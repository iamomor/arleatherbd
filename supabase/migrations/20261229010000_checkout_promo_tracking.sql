-- AR Leather round 2: full checkout fields, promo codes, order tracking.
-- Idempotent — safe to run more than once in the Supabase SQL editor.
-- Run this BEFORE deploying the matching app code (orders call the new
-- place_order signature; new params have defaults so old calls still work).

-- 1) Extra checkout / delivery fields on orders
alter table public.orders add column if not exists alt_phone text;
alter table public.orders add column if not exists division text;
alter table public.orders add column if not exists area text;
alter table public.orders add column if not exists postcode text;
alter table public.orders add column if not exists promo_code text;
alter table public.orders add column if not exists discount numeric(12,2) not null default 0;

-- 2) Promo codes (server-only: RLS on, no anon policies — codes are
--    validated by the Next.js server / place_order, never listed publicly)
create table if not exists public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  type text not null default 'percent' check (type in ('percent','fixed')),
  value numeric(12,2) not null check (value > 0),
  min_order numeric(12,2) not null default 0 check (min_order >= 0),
  max_discount numeric(12,2) check (max_discount is null or max_discount > 0),
  active boolean not null default true,
  expires_at timestamptz,
  usage_limit int check (usage_limit is null or usage_limit > 0),
  used_count int not null default 0 check (used_count >= 0),
  created_at timestamptz not null default now()
);
alter table public.promo_codes enable row level security;
-- No anon policies on purpose: only the service role (server) reads/writes.

insert into public.promo_codes (code, type, value, min_order, max_discount, active)
values ('WELCOME10', 'percent', 10, 0, 500, true)
on conflict (code) do nothing;

-- 3) place_order: same behaviour as before + new fields + promo validation.
--    New params have defaults, so the previous 13-arg call still works.
drop function if exists public.place_order(text,text,text,text,text,text,text,text,text,text,numeric,numeric,jsonb);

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
    where p.id = (item->>'product_id')::uuid and p.active = true
    for update of v;
    if v_price is null then raise exception 'Product or size not available'; end if;
    if v_stock < (item->>'qty')::int then raise exception 'Size % is out of stock', item->>'size'; end if;
    update public.product_variants set stock = stock - (item->>'qty')::int
    where product_id = (item->>'product_id')::uuid and size = item->>'size';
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
