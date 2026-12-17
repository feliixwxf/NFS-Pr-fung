create table if not exists public.medication_bag_templates (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  placements jsonb not null check (jsonb_typeof(placements) = 'object' and octet_length(placements::text) <= 524288),
  updated_at timestamptz not null default now()
);

alter table public.medication_bag_templates enable row level security;
revoke all on public.medication_bag_templates from anon, authenticated;
grant select, insert, update on public.medication_bag_templates to authenticated;

create policy "Read own PAX template" on public.medication_bag_templates
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own PAX template" on public.medication_bag_templates
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own PAX template" on public.medication_bag_templates
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
