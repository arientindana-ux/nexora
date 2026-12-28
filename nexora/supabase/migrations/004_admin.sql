alter table public.profiles add column is_admin boolean not null default false;

-- Komisi simulasi 2,5%. Dicatat oleh database supaya satu paket dengan perubahan status.
create function record_commission() returns trigger language plpgsql as $$
begin
  if new.status = 'SUCCESS' then
    insert into commission_ledger (order_id, amount_idr, kind)
    values (new.id, new.price_idr * 250 / 10000, 'EARNED') on conflict (order_id, kind) do nothing;
  elsif new.status = 'REFUNDED' then
    insert into commission_ledger (order_id, amount_idr, kind)
    select order_id, amount_idr, 'REVERSAL' from commission_ledger where order_id = new.id and kind = 'EARNED'
    on conflict (order_id, kind) do nothing;
  end if;
  return new;
end $$;
create trigger orders_commission after update of status on orders for each row execute function record_commission();

grant select on public.profiles to service_role;
grant select, insert on public.commission_ledger to service_role;
grant usage on sequence public.commission_ledger_id_seq to service_role;
