-- ConveniênciaApp — schema do Supabase
-- Como rodar: Supabase > SQL Editor > New query > cole este SQL > Run
-- Projeto: https://dibuyoiytfvljdufhyar.supabase.co

create table if not exists conv_users (
  id text primary key,
  role text not null,
  name text not null,
  doc_type text not null default 'CPF',
  doc text not null,
  email text not null,
  phone text default '',
  password text not null,
  birth_date text default '',
  cep text default '',
  street text default '',
  number text default '',
  complement text default '',
  neighborhood text default '',
  city text default '',
  state text default '',
  store_name text,
  invite_code_used text,
  fingerprint boolean default false,
  face_id boolean default false,
  permissions jsonb not null default '{"canOrder":true,"seeOffers":true,"seePrices":true,"seeRatings":true,"seeHistory":true,"categories":[]}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists conv_products (
  id bigint primary key,
  name text not null,
  detail text default '',
  price numeric not null default 0,
  cost numeric not null default 0,
  old_price numeric,
  image text default '',
  category text not null default 'bebidas',
  rating numeric not null default 4.5,
  reviews integer not null default 0,
  unit text not null default 'un',
  barcode text default '',
  stock integer not null default 0,
  min_stock integer not null default 5,
  expiry text default '',
  active boolean default true
);

create table if not exists conv_sales (
  id text primary key,
  date timestamptz not null default now(),
  channel text not null default 'delivery',
  user_id text,
  user_name text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null default 0,
  delivery_fee numeric not null default 0,
  total numeric not null default 0,
  payment text not null default 'dinheiro',
  cash_received numeric,
  change numeric,
  status text not null default 'aguardando',
  proof_image text,
  ready_at timestamptz
);

create table if not exists conv_codes (
  code text primary key,
  created_by text default 'admin',
  created_at timestamptz default now(),
  used_by text,
  used_at timestamptz
);

create table if not exists conv_settings (
  id integer primary key,
  store_name text default 'ConveniênciaApp',
  free_delivery_from numeric default 35,
  delivery_fee numeric default 4.99,
  hide_admin_login boolean default false,
  open_until text default '22h',
  pix_key text default '',
  pix_name text default '',
  card_payment_link text default '',
  pickup_note text default 'Retire em até 30 minutos',
  pickup_minutes integer default 30,
  app_link text default ''
);

create table if not exists conv_cash (
  date text primary key,
  open boolean default false,
  opening_balance numeric default 0,
  movements jsonb not null default '[]'::jsonb,
  closed boolean default false,
  counted_cash numeric,
  closed_at timestamptz
);

-- Acesso: o app usa a anon key e o RLS fica aberto para leitura/escrita
-- (fase de testes; na fase de produção, restrinja por usuário autenticado)
alter table conv_users enable row level security;
alter table conv_products enable row level security;
alter table conv_sales enable row level security;
alter table conv_codes enable row level security;
alter table conv_settings enable row level security;
alter table conv_cash enable row level security;

drop policy if exists "all anon" on conv_users;
drop policy if exists "all anon" on conv_products;
drop policy if exists "all anon" on conv_sales;
drop policy if exists "all anon" on conv_codes;
drop policy if exists "all anon" on conv_settings;
drop policy if exists "all anon" on conv_cash;

create policy "all anon" on conv_users for all using (true) with check (true);
create policy "all anon" on conv_products for all using (true) with check (true);
create policy "all anon" on conv_sales for all using (true) with check (true);
create policy "all anon" on conv_codes for all using (true) with check (true);
create policy "all anon" on conv_settings for all using (true) with check (true);
create policy "all anon" on conv_cash for all using (true) with check (true);

-- Permissões para a anon key (sem isso dá "permission denied")
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Tempo real: sem isso o pedido feito no celular não aparece sozinho no notebook
alter publication supabase_realtime add table conv_sales;
alter publication supabase_realtime add table conv_users;
alter publication supabase_realtime add table conv_products;
alter publication supabase_realtime add table conv_codes;
alter publication supabase_realtime add table conv_settings;
alter publication supabase_realtime add table conv_cash;
