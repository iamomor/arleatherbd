-- Salma Signature round 3: colour x size variants + brand rename.
-- Idempotent — safe to run more than once in the Supabase SQL editor.
-- Run BEFORE deploying the matching app code (admin save writes colour_hex).

-- 1) Per-variant swatch colour
alter table public.product_variants add column if not exists colour_hex text;
update public.product_variants v set colour_hex = p.colour_hex
  from public.products p where p.id = v.product_id and v.colour_hex is null;

-- 2) Brand rename in live settings (only where keys exist / insert missing)
insert into public.site_settings (key, value) values
  ('brandName', '"Salma Signature"'),
  ('tagline', '"Crafted for a Timeless You — genuine leather, made by hand in Hazaribagh."'),
  ('address', '"Hazaribagh, Zigatola, Dhaka 1209 (Tannery More)"'),
  ('facebook', '"https://www.facebook.com/arleather.official"'),
  ('email', '"arman623080@gmail.com"'),
  ('hours', '"Always open — order anytime, we reply on Messenger & WhatsApp"'),
  ('heroEyebrow', '"SALMA SIGNATURE — LEATHER & CRAFT"')
on conflict (key) do update set value = excluded.value;
-- Story/about: swap old brand name in place, keep admin's own wording.
update public.site_settings
  set value = to_jsonb(replace(value #>> '{}', 'AR Leather', 'Salma Signature'))
  where key in ('story', 'aboutText', 'heroText') and value #>> '{}' like '%AR Leather%';

-- 3) Multi-colour demo variants (Derby: Black + Brown alongside Tan;
--    Tote: Maroon + Black alongside Cognac). Only if those demo products
--    exist and the colour rows are not already there.
insert into public.product_variants (product_id, size, colour, colour_hex, stock)
select p.id, s.size, c.colour, c.hex, s.stock
from public.products p
cross join (values ('Black','#1c1512'), ('Brown','#6b4423')) as c(colour, hex)
cross join (values ('39',2),('40',4),('41',3),('42',5),('43',3),('44',1)) as s(size, stock)
where p.slug = 'derby-tan'
on conflict (product_id, size, colour) do nothing;

insert into public.product_variants (product_id, size, colour, colour_hex, stock)
select p.id, 'Free Size', c.colour, c.hex, c.stock
from public.products p
cross join (values ('Maroon','#5e1f24',4), ('Black','#1c1512',0)) as c(colour, hex, stock)
where p.slug = 'leather-tote-cognac'
on conflict (product_id, size, colour) do nothing;

-- 4) place_order: variant lookup + stock decrement now match colour AND size
--    (previously size only, so multi-colour stock could be taken from the
--    wrong colour). Signature unchanged from round 2.
create or replace function public.place_order(
  p_number text, p_customer_name text, p_phone text, p_email text, p_district text,
  p_address text, p_notes text, p_payment text, p_source text, p_clerk_user_id text,
  p_delivery_inside numeric, p_delivery_outside numeric, p_items jsonb,
  p_alt_phone text default null, p_division text default null,
  p_area text default null, p_postcode text default null,
  p_promo_code text default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid; v_subtotal numeric := 0; v_delivery numeric; v_discount numeric := 0;
  item jsonb; v_price numeric; v_name text; v_stock int; v_promo public.promo_codes%rowtype;
begin
  v_delivery := case when p_district = 'Dhaka' then p_delivery_inside else p_delivery_outside end;
  insert into public.orders (number, customer_name, phone, alt_phone, email, division,
    district, area, address, postcode, notes, payment, source, clerk_user_id)
  values (p_number, p_customer_name, p_phone, p_alt_phone, p_email, p_division,
    p_district, p_area, p_address, p_postcode, p_notes, p_payment, p_source, p_clerk_user_id)
  returning id into v_order_id;

  for item in select * from jsonb_array_elements(p_items) loop
    select p.price, p.name, v.stock into v_price, v_name, v_stock
    from public.products p
    join public.product_variants v on v.product_id = p.id and v.size = item->>'size'
      and v.colour = coalesce(item->>'colour', v.colour)
    where p.id = (item->>'product_id')::uuid and p.active = true
    for update of v;
    if v_price is null then raise exception 'দুঃখিত, এই রঙ/সাইজটি এখন স্টকে নেই — অন্য সাইজ বা রঙ দেখুন।'; end if;
    if v_stock < (item->>'qty')::int then raise exception 'দুঃখিত, এই সাইজটি এখন স্টকে নেই — অন্য সাইজ বা রঙ দেখুন।'; end if;
    update public.product_variants set stock = stock - (item->>'qty')::int
    where product_id = (item->>'product_id')::uuid and size = item->>'size'
      and colour = coalesce(item->>'colour', colour);
    insert into public.order_items (order_id, product_id, product_name, size, colour, qty, price)
    values (v_order_id, (item->>'product_id')::uuid, v_name, item->>'size',
            coalesce(item->>'colour',''), (item->>'qty')::int, v_price);
    v_subtotal := v_subtotal + v_price * (item->>'qty')::int;
  end loop;

  -- Promo re-validated here against the DB-computed subtotal (atomic:
  -- any failure rolls back the whole order incl. stock changes).
  if p_promo_code is not null and btrim(p_promo_code) <> '' then
    select * into v_promo from public.promo_codes
    where code = upper(btrim(p_promo_code)) for update;
    if not found then raise exception 'Promo code not found.'; end if;
    if not v_promo.active then raise exception 'This promo code is not active.'; end if;
    if v_promo.expires_at is not null and v_promo.expires_at < now() then
      raise exception 'This promo code has expired.'; end if;
    if v_promo.usage_limit is not null and v_promo.used_count >= v_promo.usage_limit then
      raise exception 'This promo code has reached its usage limit.'; end if;
    if v_subtotal < v_promo.min_order then
      raise exception 'This code needs a minimum order of ৳%.', v_promo.min_order; end if;
    v_discount := case when v_promo.type = 'percent'
      then round(v_subtotal * v_promo.value / 100) else v_promo.value end;
    if v_promo.max_discount is not null then
      v_discount := least(v_discount, v_promo.max_discount); end if;
    v_discount := least(v_discount, v_subtotal);
    update public.promo_codes set used_count = used_count + 1 where id = v_promo.id;
  end if;

  update public.orders
  set subtotal = v_subtotal, discount = v_discount,
      promo_code = case when v_discount > 0 then upper(btrim(p_promo_code)) else null end,
      delivery = v_delivery, total = v_subtotal - v_discount + v_delivery
  where id = v_order_id;
  return v_order_id;
end $$;
