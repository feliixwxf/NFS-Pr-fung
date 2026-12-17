-- The shared standard is now a versioned app asset, not a cloud-editable layout.
revoke update (placements) on public.medication_bag_standard from anon, authenticated;
