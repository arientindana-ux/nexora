create function handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

insert into public.profiles (id) select id from auth.users on conflict do nothing;

-- RLS "order sendiri" tetap membatasi baris per pengguna.
grant select on public.orders to authenticated;
