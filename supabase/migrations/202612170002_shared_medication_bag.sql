-- Configure the owner's verified auth.users.id in the SQL editor, not in client code.
create table public.medication_bag_owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null references auth.users(id) on delete cascade
);
alter table public.medication_bag_owner enable row level security;
revoke all on public.medication_bag_owner from anon, authenticated;
grant select on public.medication_bag_owner to authenticated;
create policy "Read own PAX ownership" on public.medication_bag_owner
  for select to authenticated using ((select auth.uid()) = user_id);

create table public.medication_bag_standard (
  singleton boolean primary key default true check (singleton),
  placements jsonb not null default '{}'::jsonb
    check (jsonb_typeof(placements) = 'object' and octet_length(placements::text) <= 524288)
);
insert into public.medication_bag_standard (singleton) values (true);
alter table public.medication_bag_standard enable row level security;
revoke all on public.medication_bag_standard from anon, authenticated;
grant select on public.medication_bag_standard to authenticated;
grant update (placements) on public.medication_bag_standard to authenticated;
create policy "Read standard PAX template" on public.medication_bag_standard
  for select to authenticated using (true);
create policy "Owner updates standard PAX template" on public.medication_bag_standard
  for update to authenticated
  using (exists (select 1 from public.medication_bag_owner where user_id = (select auth.uid())))
  with check (exists (select 1 from public.medication_bag_owner where user_id = (select auth.uid())));
