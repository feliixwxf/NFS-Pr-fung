-- The single shared template is readable by everyone. Writes still require the assigned owner.
grant select on public.medication_bag_standard to anon;
grant update (placements) on public.medication_bag_standard to authenticated;
drop policy if exists "Public reads standard PAX template" on public.medication_bag_standard;
create policy "Public reads standard PAX template" on public.medication_bag_standard
  for select to anon using (true);
