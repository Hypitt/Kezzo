-- update-68: choose which emails to receive (marketplace requests, missions, reviews, new followers).
-- Messages keep their own switch (profiles.email_messages). Safe to run more than once.
alter table public.profiles add column if not exists email_prefs jsonb not null default '{}'::jsonb;
alter table public.profiles drop constraint if exists profiles_email_prefs_check;
alter table public.profiles add constraint profiles_email_prefs_check check (jsonb_typeof(email_prefs) = 'object' and pg_column_size(email_prefs) < 500);
grant update (email_prefs) on public.profiles to authenticated;

alter table public.email_log drop constraint if exists email_log_kind_check;
alter table public.email_log add constraint email_log_kind_check check (kind in ('message', 'group', 'request', 'application', 'review', 'follower'));
