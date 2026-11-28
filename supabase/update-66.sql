-- Update 66: Creators marketplace, step 2.
-- 1) Opportunities page gets a new kind, "gig" (creative missions posted by brands/businesses). Existing kinds are unchanged.
-- 2) Creators apply to gigs; the author shortlists, accepts or declines.
-- 3) Paid visibility (featured creator, promoted service, sponsored opportunity) is requested with a payment reference and approved by an admin.

alter table public.opportunities drop constraint if exists opportunities_kind_check;
alter table public.opportunities add constraint opportunities_kind_check check (kind in ('scholarship', 'job', 'training', 'event', 'other', 'gig'));
alter table public.opportunities add column if not exists budget numeric(12, 2) check (budget is null or (budget >= 0 and budget < 1000000000));
alter table public.opportunities add column if not exists currency text not null default '' check (char_length(currency) <= 12);
alter table public.opportunities add column if not exists creator_category text not null default '' check (char_length(creator_category) <= 40);
alter table public.opportunities add column if not exists sponsored_until timestamptz;
grant insert (budget, currency, creator_category) on public.opportunities to authenticated;
grant update (budget, currency, creator_category) on public.opportunities to authenticated;

create table if not exists public.opportunity_applications (
  id uuid primary key default gen_random_uuid(),
  opp_id uuid not null references public.opportunities (id) on delete cascade,
  creator_id uuid not null references public.profiles (id) on delete cascade,
  message text not null check (char_length(message) between 10 and 1000),
  offer numeric(12, 2) check (offer is null or (offer >= 0 and offer < 1000000000)),
  currency text not null default '' check (char_length(currency) <= 12),
  status text not null default 'new' check (status in ('new', 'shortlisted', 'accepted', 'declined', 'withdrawn')),
  created_at timestamptz not null default now(),
  unique (opp_id, creator_id)
);
create index if not exists opp_apps_opp_idx on public.opportunity_applications (opp_id, created_at desc);
drop trigger if exists oa_sensitive on public.opportunity_applications;
create trigger oa_sensitive before insert on public.opportunity_applications for each row execute function public._reject_sensitive('message');
alter table public.opportunity_applications enable row level security;
revoke all on public.opportunity_applications from anon, authenticated;
drop policy if exists oa_read on public.opportunity_applications;
create policy oa_read on public.opportunity_applications for select to authenticated
  using (creator_id = auth.uid() or public.is_admin() or exists (select 1 from public.opportunities o where o.id = opp_id and o.author_id = auth.uid()));
grant select on public.opportunity_applications to authenticated;

create or replace function public.apply_opportunity(p_opp uuid, p_message text, p_offer numeric default null, p_currency text default '')
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); o public.opportunities;
begin
  if me is null then raise exception 'not_signed_in'; end if;
  select * into o from public.opportunities where id = p_opp and not hidden;
  if not found or o.kind <> 'gig' then raise exception 'not_found'; end if;
  if o.author_id = me then raise exception 'own_item'; end if;
  if o.deadline is not null and o.deadline < current_date then raise exception 'closed'; end if;
  if not public._creator_visible(me) then raise exception 'creator_profile_required'; end if;
  if (select count(*) from public.opportunity_applications where creator_id = me and created_at > now() - interval '1 day') >= 20 then raise exception 'rate_limited'; end if;
  insert into public.opportunity_applications (opp_id, creator_id, message, offer, currency) values (p_opp, me, left(trim(p_message), 1000), p_offer, left(coalesce(p_currency, ''), 12));
  return 'ok';
exception when unique_violation then raise exception 'already_applied';
end; $$;
revoke all on function public.apply_opportunity(uuid, text, numeric, text) from public, anon;
grant execute on function public.apply_opportunity(uuid, text, numeric, text) to authenticated;

create or replace function public.opportunity_applications_list(p_opp uuid)
returns table (id uuid, creator_id uuid, name text, handle text, avatar_url text, message text, offer numeric, currency text, status text, created_at timestamptz, avg_rating numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.opportunities o where o.id = p_opp and (o.author_id = auth.uid() or public.is_admin())) then return; end if;
  return query select a.id, a.creator_id, coalesce(nullif(c.stage_name, ''), p.display_name), p.handle, p.avatar_url, a.message, a.offer, a.currency, a.status, a.created_at,
    (select round(avg(r.rating)::numeric, 2) from public.creator_reviews r where r.reviewee_id = a.creator_id and r.reviewer_role = 'customer' and not r.hidden)
    from public.opportunity_applications a join public.profiles p on p.id = a.creator_id left join public.creator_profiles c on c.user_id = a.creator_id
   where a.opp_id = p_opp and a.status <> 'withdrawn' order by a.created_at desc;
end; $$;
revoke all on function public.opportunity_applications_list(uuid) from public, anon;
grant execute on function public.opportunity_applications_list(uuid) to authenticated;

create or replace function public.opportunity_application_step(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
declare a public.opportunity_applications; author uuid;
begin
  select * into a from public.opportunity_applications where id = p_id;
  if not found then raise exception 'not_found'; end if;
  select author_id into author from public.opportunities where id = a.opp_id;
  if auth.uid() = author and p_status in ('shortlisted', 'accepted', 'declined') and a.status <> 'withdrawn' then
    update public.opportunity_applications set status = p_status where id = p_id;
  elsif auth.uid() = a.creator_id and p_status = 'withdrawn' then
    update public.opportunity_applications set status = 'withdrawn' where id = p_id;
  else raise exception 'forbidden'; end if;
end; $$;
revoke all on function public.opportunity_application_step(uuid, text) from public, anon;
grant execute on function public.opportunity_application_step(uuid, text) to authenticated;

-- the creator-space badge now also counts new applications on my gigs
create or replace function public.creator_alerts() returns int language sql stable security definer set search_path = public as $$
  select (select count(*) from public.creator_requests where (creator_id = auth.uid() and status = 'new') or (customer_id = auth.uid() and status = 'quoted'))::int
       + (select count(*) from public.opportunity_applications a join public.opportunities o on o.id = a.opp_id where o.author_id = auth.uid() and a.status = 'new')::int;
$$;
revoke all on function public.creator_alerts() from public, anon;
grant execute on function public.creator_alerts() to authenticated;

-- Paid visibility ---------------------------------------------------------------------------------
create table if not exists public.creator_boosts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('featured_creator', 'promoted_service', 'sponsored_opportunity')),
  target_id uuid,
  days int not null check (days between 1 and 365),
  amount numeric(12, 2) not null default 0,
  currency text not null default '',
  country text not null default '',
  reference text not null check (char_length(reference) between 3 and 80),
  note text not null default '' check (char_length(note) <= 300),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reason text not null default '',
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create unique index if not exists creator_boosts_ref_idx on public.creator_boosts (lower(reference));
drop trigger if exists cb_sensitive on public.creator_boosts;
create trigger cb_sensitive before insert on public.creator_boosts for each row execute function public._reject_sensitive('reference', 'note');
alter table public.creator_boosts enable row level security;
revoke all on public.creator_boosts from anon, authenticated;
drop policy if exists cb_read on public.creator_boosts;
create policy cb_read on public.creator_boosts for select to authenticated using (user_id = auth.uid() or public.is_admin());
grant select on public.creator_boosts to authenticated;

create or replace function public.submit_boost(p_kind text, p_target uuid, p_country text, p_reference text, p_note text default '')
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); cfg jsonb;
begin
  if me is null then raise exception 'not_signed_in'; end if;
  select value into cfg from public.marketplace_settings where key = p_kind;
  if cfg is null or not coalesce((cfg ->> 'enabled')::boolean, false) then raise exception 'boost_disabled'; end if;
  if p_kind = 'featured_creator' then
    if not exists (select 1 from public.creator_profiles where user_id = me) then raise exception 'creator_profile_required'; end if;
  elsif p_kind = 'promoted_service' then
    if not exists (select 1 from public.creator_services where id = p_target and owner_id = me) then raise exception 'not_found'; end if;
  elsif p_kind = 'sponsored_opportunity' then
    if not exists (select 1 from public.opportunities where id = p_target and author_id = me and kind = 'gig') then raise exception 'not_found'; end if;
  else raise exception 'bad_kind'; end if;
  if exists (select 1 from public.creator_boosts where user_id = me and kind = p_kind and coalesce(target_id, me) = coalesce(p_target, me) and status = 'pending') then return 'pending'; end if;
  if exists (select 1 from public.creator_boosts where lower(reference) = lower(trim(p_reference))) then return 'duplicate'; end if;
  insert into public.creator_boosts (user_id, kind, target_id, days, amount, currency, country, reference, note)
  values (me, p_kind, p_target, greatest(coalesce((cfg ->> 'days')::int, 7), 1), coalesce((cfg ->> 'amount')::numeric, 0), coalesce(cfg ->> 'currency', ''), left(coalesce(p_country, ''), 60), left(trim(p_reference), 80), left(coalesce(p_note, ''), 300));
  return 'ok';
end; $$;
revoke all on function public.submit_boost(text, uuid, text, text, text) from public, anon;
grant execute on function public.submit_boost(text, uuid, text, text, text) to authenticated;

create or replace function public.admin_boosts(p_status text default 'pending')
returns table (id uuid, user_name text, handle text, kind text, target_title text, days int, amount numeric, currency text, country text, reference text, note text, status text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query select b.id, p.display_name, p.handle, b.kind,
      case b.kind when 'promoted_service' then (select s.title from public.creator_services s where s.id = b.target_id)
                  when 'sponsored_opportunity' then (select o.title from public.opportunities o where o.id = b.target_id) else null end,
      b.days, b.amount, b.currency, b.country, b.reference, b.note, b.status, b.created_at
    from public.creator_boosts b join public.profiles p on p.id = b.user_id
   where p_status = '' or b.status = p_status order by b.created_at desc limit 100;
end; $$;
revoke all on function public.admin_boosts(text) from public, anon;
grant execute on function public.admin_boosts(text) to authenticated;

create or replace function public.admin_decide_boost(p_id uuid, p_approve boolean, p_reason text default '')
returns void language plpgsql security definer set search_path = public as $$
declare b public.creator_boosts;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select * into b from public.creator_boosts where id = p_id and status = 'pending' for update;
  if not found then raise exception 'not_found'; end if;
  if p_approve then
    if b.kind = 'featured_creator' then
      update public.creator_profiles set featured = true, featured_until = greatest(coalesce(featured_until, now()), now()) + make_interval(days => b.days) where user_id = b.user_id;
    elsif b.kind = 'promoted_service' then
      update public.creator_services set promoted_until = greatest(coalesce(promoted_until, now()), now()) + make_interval(days => b.days) where id = b.target_id;
    else
      update public.opportunities set sponsored_until = greatest(coalesce(sponsored_until, now()), now()) + make_interval(days => b.days) where id = b.target_id;
    end if;
  end if;
  update public.creator_boosts set status = case when p_approve then 'approved' else 'rejected' end, reason = left(coalesce(p_reason, ''), 200), decided_at = now() where id = p_id;
  perform public.log_admin('boost_decision', 'boost', p_id, case when p_approve then 'approved' else 'rejected' end);
end; $$;
revoke all on function public.admin_decide_boost(uuid, boolean, text) from public, anon;
grant execute on function public.admin_decide_boost(uuid, boolean, text) to authenticated;

-- Admin can also sponsor or un-sponsor a gig directly
create or replace function public.admin_sponsor_opportunity(p_id uuid, p_days int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.opportunities set sponsored_until = case when coalesce(p_days, 0) > 0 then now() + make_interval(days => p_days) end where id = p_id;
  perform public.log_admin('sponsor_opportunity', 'opportunity', p_id, coalesce(p_days, 0)::text);
end; $$;
revoke all on function public.admin_sponsor_opportunity(uuid, int) from public, anon;
grant execute on function public.admin_sponsor_opportunity(uuid, int) to authenticated;
