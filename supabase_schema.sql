-- ============================================================================
-- Aroma Coffee & Bistro — Supabase schema
-- Run this whole file in: Supabase Dashboard → SQL Editor → New query
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Tables
-- ----------------------------------------------------------------------------

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  price integer not null default 0 check (price >= 0),
  category text not null check (category in ('coffee', 'breakfast', 'desserts', 'cold')),
  image_url text not null default '',
  tags text[] not null default '{}',
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number serial unique,
  table_number text not null,
  items jsonb not null default '[]'::jsonb,
  total_price integer not null default 0 check (total_price >= 0),
  -- Payment method is appended to this free-form note as "Վճարում՝ ..."
  -- so existing databases do not need a new column.
  note text not null default '',
  status text not null default 'Նոր'
    check (status in ('Նոր', 'Պատրաստվում է', 'Մատուցված է')),
  created_at timestamptz not null default now()
);

create index if not exists menu_items_category_idx
  on public.menu_items (category, created_at);

create index if not exists orders_created_at_idx
  on public.orders (created_at desc);

-- ----------------------------------------------------------------------------
-- Initial Armenian cafe menu
-- Fixed UUIDs keep the demo data stable between SQL re-runs.
-- ----------------------------------------------------------------------------

insert into public.menu_items
  (id, title, description, price, category, image_url, tags, is_available)
values
  (
    '11111111-1111-4111-8111-111111111101',
    'Արոմա էսպրեսո',
    'Կրկնակի էսպրեսո՝ ընտրված արաբիկա հատիկներից։ Թավշյա բույր, թանձր համ։',
    1400,
    'coffee',
    'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=900&q=80',
    array['sugar-free', 'popular'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Տաք լատտե «Արոմա»',
    'Նուրբ էսպրեսո՝ թարմ կաթի փրփուրով և վանիլի թեթև երանգով։',
    1900,
    'coffee',
    'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=900&q=80',
    array['popular'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Վանիլային կապուչինո',
    'Փափուկ կաթի փրփուր, վանիլ և հավասարակշռված սուրճի համ։',
    1800,
    'coffee',
    'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=900&q=80',
    array[]::text[],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'Սառը սուրճ «Երևան»',
    '18 ժամ թրմված սառը սուրճ՝ նարնջի թարմ երանգով և սառույցով։',
    2000,
    'coffee',
    'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80',
    array['sugar-free', 'vegan', 'popular'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111201',
    'Կարագով բրիոշ և մեղր',
    'Թարմ թխված բրիոշ՝ ֆերմերային կարագով և ծաղկի մեղրով։',
    1900,
    'breakfast',
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80',
    array['popular'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111202',
    'Ավոկադո տոստ',
    'Խրթխրթան հաց, հասած ավոկադո, բալզամիկ և չերի լոլիկ։',
    2400,
    'breakfast',
    'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?auto=format&fit=crop&w=900&q=80',
    array['sugar-free', 'vegan', 'popular'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111203',
    'Շաքշուկա',
    'Թեթև կծվող լոլիկի սոուսում՝ ձու, չիլի և թարմ ռեհան։',
    2600,
    'breakfast',
    'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=80',
    array['sugar-free'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111204',
    'Բլինչիկներ՝ հատապտուղներով',
    'Փափուկ բլինչիկներ, հարած սերուցք և սեզոնային հատապտուղներ։',
    2200,
    'breakfast',
    'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=900&q=80',
    array[]::text[],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111301',
    'Նյու Յորք չիզքեյք',
    'Կրեմային չիզքեյք՝ վանիլային բիսկվիթի հիմքով և թարմ հապալասով։',
    2300,
    'desserts',
    'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80',
    array['popular'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111302',
    'Շոկոլադե բրաունի',
    'Խոնավ շոկոլադե բրաունի՝ 70% կակաոյով և ծովի աղով։',
    1800,
    'desserts',
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80',
    array['popular'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111303',
    'Տիրամիսու',
    'Սուրճով թրջված սավոյարդի և մասկարպոնե սերուցք՝ կակաոյի շերտով։',
    2200,
    'desserts',
    'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80',
    array[]::text[],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111304',
    'Վեգան շոկոլադե տորթ',
    'Նուշի ալյուր, կակաո և խուրմա՝ առանց կենդանական բաղադրիչների։',
    2100,
    'desserts',
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
    array['sugar-free', 'vegan'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111401',
    'Ցիտրուսային լիմոնադ',
    'Թարմ կիտրոն, նարինջ, անանուխ և թեթև գազավորված ջուր։',
    1600,
    'cold',
    'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80',
    array['vegan'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111402',
    'Սառը թեյ՝ դեղձով',
    'Սև թեյ, հասած դեղձ և անանուխ՝ մատուցված սառույցով։',
    1700,
    'cold',
    'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=80',
    array['sugar-free', 'vegan'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111403',
    'Հատապտղային սմուզի',
    'Ազնվամորի, հապալաս և բանան՝ թանձր յոգուրտի հիմքով։',
    2000,
    'cold',
    'https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=900&q=80',
    array['popular'],
    true
  ),
  (
    '11111111-1111-4111-8111-111111111404',
    'Սառը կաթնային լատտե',
    'Էսպրեսո, սառը կաթ և վանիլ՝ ամառային թարմությամբ։',
    2000,
    'cold',
    'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=80',
    array['popular'],
    true
  )
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- Demo RLS: open read/write policies so the /admin demo works without auth.
-- Do not use these policies in production.
-- ----------------------------------------------------------------------------

alter table public.menu_items enable row level security;
alter table public.orders enable row level security;

drop policy if exists "menu_items_read_all" on public.menu_items;
create policy "menu_items_read_all"
  on public.menu_items for select
  to anon, authenticated
  using (true);

drop policy if exists "menu_items_update_demo" on public.menu_items;
create policy "menu_items_update_demo"
  on public.menu_items for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "menu_items_insert_demo" on public.menu_items;
create policy "menu_items_insert_demo"
  on public.menu_items for insert
  to anon, authenticated
  with check (true);

drop policy if exists "menu_items_delete_demo" on public.menu_items;
create policy "menu_items_delete_demo"
  on public.menu_items for delete
  to anon, authenticated
  using (true);

drop policy if exists "orders_read_all" on public.orders;
create policy "orders_read_all"
  on public.orders for select
  to anon, authenticated
  using (true);

drop policy if exists "orders_insert_demo" on public.orders;
create policy "orders_insert_demo"
  on public.orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists "orders_update_demo" on public.orders;
create policy "orders_update_demo"
  on public.orders for update
  to anon, authenticated
  using (true)
  with check (true);

-- Supabase normally grants these already; keeping them explicit makes the demo
-- work on projects with restricted default privileges.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.menu_items to anon, authenticated;
grant select, insert, update on public.orders to anon, authenticated;
grant usage, select on sequence public.orders_order_number_seq to anon, authenticated;

-- ----------------------------------------------------------------------------
-- Realtime
-- ----------------------------------------------------------------------------

alter table public.menu_items replica identity full;
alter table public.orders replica identity full;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'menu_items'
    ) then
      alter publication supabase_realtime add table public.menu_items;
    end if;

    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'orders'
    ) then
      alter publication supabase_realtime add table public.orders;
    end if;
  end if;
end
$$;

-- ============================================================================
-- Done. Both tables are now readable/writable by the demo and stream changes
-- through Supabase Realtime.
-- ============================================================================
