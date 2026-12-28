alter table orders add column ref text unique not null, add column server_id text;

insert into games (id, name, category) values
('mlbb','Mobile Legends','MOBA'),('hok','Honor of Kings','MOBA'),('ff','Free Fire','Battle Royale'),('pubg','PUBG Mobile','Battle Royale'),
('genshin','Genshin Impact','RPG'),('hsr','Honkai: Star Rail','RPG'),('roblox','Roblox','Gaming Currency'),('steam','Steam Wallet','Gaming Currency')
on conflict do nothing;

insert into products (id, game_id, label, price_idr)
select g.id || '-' || p.n, g.id, p.n || ' ' || g.unit, p.price
from (values ('mlbb','Diamond'),('hok','Token'),('ff','Diamond'),('pubg','UC'),('genshin','Crystal'),('hsr','Shard'),('roblox','Robux'),('steam','Poin')) g(id, unit)
cross join (values (86,20000),(172,39000),(429,96000)) p(n, price)
on conflict do nothing;

create function log_order_status() returns trigger language plpgsql as $$
begin
  insert into order_status_logs (order_id, status) values (new.id, new.status);
  return new;
end $$;
create trigger orders_log after insert or update of status on orders for each row execute function log_order_status();

grant select, insert, update on orders to service_role;
grant select, insert on order_status_logs to service_role;
grant usage on sequence order_status_logs_id_seq to service_role;
