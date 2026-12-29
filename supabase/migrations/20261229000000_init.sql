-- AR Leather initial schema. Run in Supabase SQL editor or `supabase db push`.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text unique not null,
  email text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  description text default '',
  category_group text default '',
  created_at timestamptz not null default now()
);
alter table public.categories add column if not exists category_group text default '';

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null,
  price numeric(12,2) not null check (price >= 0),
  compare_price numeric(12,2),
  colour text not null default '',
  colour_hex text default '#3a2417',
  description text default '',
  details text default '',
  image_url text,
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null,
  colour text not null default '',
  stock int not null default 0 check (stock >= 0),
  unique (product_id, size, colour)
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  sort_order int not null default 0
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  number text unique not null,
  customer_name text not null,
  phone text not null,
  email text,
  district text not null,
  address text not null,
  notes text,
  payment text not null default 'Cash on Delivery',
  source text not null default 'checkout' check (source in ('request','checkout')),
  status text not null default 'pending' check (status in ('pending','confirmed','shipped','delivered','cancelled')),
  clerk_user_id text,
  subtotal numeric(12,2) not null default 0,
  delivery numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  size text not null,
  colour text not null default '',
  qty int not null check (qty between 1 and 5),
  price numeric(12,2) not null
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  order_number text not null,
  title text not null,
  message text not null default '',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.site_settings enable row level security;
alter table public.admin_notifications enable row level security;

-- Public read for storefront data. All writes go through the Next.js server
-- (service role, server-only) after Clerk role checks. No anon writes.
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);
drop policy if exists "public read active products" on public.products;
create policy "public read active products" on public.products for select using (active = true);
drop policy if exists "public read variants" on public.product_variants;
create policy "public read variants" on public.product_variants for select using (true);
drop policy if exists "public read images" on public.product_images;
create policy "public read images" on public.product_images for select using (true);
drop policy if exists "public read settings" on public.site_settings;
create policy "public read settings" on public.site_settings for select using (true);
-- profiles / orders / order_items / admin_notifications: no anon policies (server-only access).

-- Transactional order placement: re-reads price + stock, decrements stock atomically.
create or replace function public.place_order(
  p_number text, p_customer_name text, p_phone text, p_email text, p_district text,
  p_address text, p_notes text, p_payment text, p_source text, p_clerk_user_id text,
  p_delivery_inside numeric, p_delivery_outside numeric, p_items jsonb
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid; v_subtotal numeric := 0; v_delivery numeric; item jsonb;
  v_price numeric; v_name text; v_stock int;
begin
  v_delivery := case when p_district = 'Dhaka' then p_delivery_inside else p_delivery_outside end;
  insert into public.orders (number, customer_name, phone, email, district, address, notes, payment, source, clerk_user_id)
  values (p_number, p_customer_name, p_phone, p_email, p_district, p_address, p_notes, p_payment, p_source, p_clerk_user_id)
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

  update public.orders set subtotal = v_subtotal, delivery = v_delivery, total = v_subtotal + v_delivery
  where id = v_order_id;
  return v_order_id;
end $$;

-- Storage bucket for product photos (public read; uploads via server/admin only).
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
on conflict (id) do nothing;
drop policy if exists "public read product images" on storage.objects;
create policy "public read product images" on storage.objects for select using (bucket_id = 'product-images');
-- No anon insert/update/delete policies: admin uploads use the service role from the server.

-- Seed categories + products (idempotent by slug)
insert into public.categories (name, slug, description, category_group) values
  ('Men''s Shoes','mens-shoes','Formal, boots, loafers and slides for men','Men''s Shoes'),
  ('Formal','formal','Genuine leather selection','Men''s Shoes'),
  ('Boots','boots','Genuine leather selection','Men''s Shoes'),
  ('Loafers','loafers','Genuine leather selection','Men''s Shoes'),
  ('Slides','slides','Genuine leather selection','Men''s Shoes'),
  ('Women''s Shoes','womens-shoes','Handcrafted leather shoes for women','Women''s Shoes'),
  ('Bags','bags','Leather bags, totes and backpacks','Bags'),
  ('Belts','belts','Full-grain leather belts','Belts'),
  ('Wallets & Accessories','wallets-accessories','Wallets, card holders and small leather goods','Wallets & Accessories')
on conflict (slug) do update set category_group = excluded.category_group;

insert into public.products (slug, name, category, price, compare_price, colour, colour_hex, description, featured) values
  ('oxford-noir','Oxford Noir','Formal',4250,null,'Black','#1c1512','Genuine leather oxford built for all-day comfort with a lightweight, durable sole.',true),
  ('derby-tan','Derby Tan','Formal',3950,4650,'Tan','#a96f35','Classic derby in warm tan leather, shaped for everyday formal wear.',true),
  ('chelsea-boot-espresso','Chelsea Boot — Espresso','Boots',5950,null,'Espresso','#3a2417','Timeless genuine leather Chelsea boot featuring flexible side gussets and a lightweight build.',true),
  ('chukka-boot-sand','Chukka Boot — Sand','Boots',4850,null,'Sand','#c8a878','Genuine leather ankle boot sculpted with a tapered silhouette and lightweight build.',false),
  ('penny-loafer-chestnut','Penny Loafer — Chestnut','Loafers',3450,3950,'Chestnut','#7a4322','Hand-laced genuine leather penny loafer designed with a flexible lightweight build.',true),
  ('horsebit-loafer-black','Horsebit Loafer — Black','Loafers',3750,null,'Black','#1c1512','Polished black loafer with a classic horsebit detail and cushioned footbed.',false),
  ('leather-slide-natural','Leather Slide — Natural','Slides',2450,2950,'Natural','#d9bd93','Natural vegetable-tanned leather slide that moulds to your foot over time.',false),
  ('cross-strap-slide-umber','Cross-Strap Slide — Umber','Slides',2650,null,'Umber','#5d3a20','Cross-strap umber slide with a contoured, all-day comfort sole.',false),
  ('womens-ballet-flat-rose','Ballet Flat — Rose Tan','Women''s Shoes',2850,3400,'Rose Tan','#b98a6a','Soft genuine leather ballet flat with cushioned insole for all-day wear.',true),
  ('womens-block-heel-black','Block Heel — Black','Women''s Shoes',3650,null,'Black','#1c1512','Elegant block heel in polished black leather with a stable, comfortable heel.',false),
  ('womens-loafer-cream','Women''s Loafer — Cream','Women''s Shoes',3250,3750,'Cream','#e6d7bd','Cream leather loafer with hand stitching and a flexible lightweight sole.',false),
  ('leather-tote-cognac','Leather Tote — Cognac','Bags',6850,7950,'Cognac','#9a5a2a','Spacious full-grain leather tote with inner zip pocket and cotton lining.',true),
  ('leather-backpack-espresso','Leather Backpack — Espresso','Bags',8950,null,'Espresso','#3a2417','Handcrafted leather backpack with padded laptop sleeve and brass fittings.',false),
  ('crossbody-bag-tan','Crossbody Bag — Tan','Bags',4450,5200,'Tan','#a96f35','Compact crossbody in warm tan leather with adjustable strap.',false),
  ('classic-belt-black','Classic Belt — Black','Belts',1450,1750,'Black','#1c1512','Full-grain black leather belt with a solid brass buckle.',false),
  ('classic-belt-brown','Classic Belt — Brown','Belts',1450,null,'Brown','#6b4423','Full-grain brown leather belt, hand-burnished edges.',false),
  ('woven-belt-tan','Woven Belt — Tan','Belts',1850,2200,'Tan','#a96f35','Hand-woven tan leather belt for smart-casual wear.',false),
  ('bifold-wallet-chestnut','Bifold Wallet — Chestnut','Wallets & Accessories',1250,1550,'Chestnut','#7a4322','Slim bifold wallet in chestnut leather with six card slots.',true),
  ('card-holder-black','Card Holder — Black','Wallets & Accessories',750,null,'Black','#1c1512','Minimal black leather card holder for everyday carry.',false),
  ('leather-key-case-natural','Key Case — Natural','Wallets & Accessories',650,null,'Natural','#d9bd93','Natural vegetable-tanned leather key case that ages beautifully.',false)
on conflict (slug) do nothing;

-- Variants: men's shoes 39-44, women's 36-41, belts 30/32/34/36/38, bags/wallets Free Size.
insert into public.product_variants (product_id, size, colour, stock)
select p.id, s.size, p.colour,
  case
    when p.slug = 'oxford-noir' and s.size = '44' then 0
    when p.slug = 'womens-loafer-cream' and s.size = '38' then 0
    when p.slug in ('crossbody-bag-tan','card-holder-black') then 0
    when p.slug = 'woven-belt-tan' and s.size in ('30','38') then 0
    else 5
  end
from public.products p
cross join lateral (
  select unnest(case
    when p.category = 'Women''s Shoes' then array['36','37','38','39','40','41']
    when p.category = 'Belts' then array['30','32','34','36','38']
    when p.category in ('Bags','Wallets & Accessories') then array['Free Size']
    else array['39','40','41','42','43','44']
  end) as size
) s
on conflict (product_id, size, colour) do nothing;

insert into public.site_settings (key, value) values
  ('brandName','"AR Leather"'), ('phone','"01932-000608"'), ('instagram','"@arleatherbd"'),
  ('messenger','"@arleatherbd"'), ('address','"Hazaribagh, Dhaka, Bangladesh"'),
  ('deliveryInside','70'), ('deliveryOutside','130'),
  ('notificationEmail','""'),
  ('saleActive','true'),
  ('saleEyebrow','"SEASON SALE • LIMITED TIME"'),
  ('saleTitle','"Eid Collection Sale"'),
  ('saleSubtitle','"Handcrafted leather shoes, bags, belts and wallets — now at special prices. Cash on Delivery across Bangladesh."'),
  ('saleDiscountText','"Up to 30% Off"'),
  ('saleButtonLabel','"Shop the Sale"'),
  ('saleButtonLink','"/shop?sale=1"'),
  ('saleImageUrl','""'),
  ('saleBgColour','"#291a10"')
on conflict (key) do nothing;
