alter table public.learning_text_highlights
  drop constraint if exists learning_text_highlights_color_check,
  add constraint learning_text_highlights_color_check
  check (color in ('yellow', 'red', 'green', 'blue'));
