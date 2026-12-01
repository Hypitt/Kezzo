-- update-69: only people with enough followers can start a battle or a live stream.
-- Change the number below (and re-run this file) to change the rule. Admins are always allowed.
create or replace function public.broadcast_min_followers() returns int language sql immutable as $$ select 500 $$;

create or replace function public._can_broadcast(p_uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = p_uid)
      or (select count(*) from public.follows where followee_id = p_uid) >= public.broadcast_min_followers();
$$;
revoke all on function public._can_broadcast(uuid) from public, anon, authenticated;

create or replace function public._require_followers() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public._can_broadcast(new.host_id) then raise exception 'followers_required'; end if;
  return new;
end $$;
revoke all on function public._require_followers() from public, anon, authenticated;

drop trigger if exists battles_require_followers on public.battles;
create trigger battles_require_followers before insert on public.battles for each row execute function public._require_followers();
drop trigger if exists live_require_followers on public.live_streams;
create trigger live_require_followers before insert on public.live_streams for each row execute function public._require_followers();

-- What the app shows: how many followers I have, the number needed, and whether I may start.
create or replace function public.broadcast_status() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'followers', (select count(*) from public.follows where followee_id = auth.uid()),
    'min', public.broadcast_min_followers(),
    'allowed', public._can_broadcast(auth.uid()));
$$;
revoke all on function public.broadcast_status() from public, anon;
grant execute on function public.broadcast_status() to authenticated;
