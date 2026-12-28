create table games (id text primary key, name text not null, category text not null);
create table products (id text primary key, game_id text not null references games on delete restrict, label text not null, price_idr integer not null check (price_idr > 0));
create table profiles (id uuid primary key references auth.users on delete cascade, full_name text);
create table orders (id uuid primary key default gen_random_uuid(), user_id uuid references profiles, product_id text not null references products, player_id text not null, price_idr integer not null, status text not null default 'PENDING', idempotency_key text unique not null, created_at timestamptz not null default now());
create table order_status_logs (id bigserial primary key, order_id uuid not null references orders on delete restrict, status text not null, created_at timestamptz not null default now());
create table commission_ledger (id bigserial primary key, order_id uuid not null references orders on delete restrict, amount_idr integer not null, kind text not null check (kind in ('EARNED','REVERSAL')), unique (order_id, kind));
create index on orders (user_id);

alter table games enable row level security;
alter table products enable row level security;
alter table profiles enable row level security;
alter table orders enable row level security;
alter table order_status_logs enable row level security;
alter table commission_ledger enable row level security;
create policy "katalog publik" on games for select using (true);
create policy "produk publik" on products for select using (true);
create policy "profil sendiri" on profiles for select using (auth.uid() = id);
create policy "order sendiri" on orders for select using (auth.uid() = user_id);
