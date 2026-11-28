-- Update 65: Creators & Artists marketplace, step 1.
-- Categories (admin-managed), professional profiles with public/private fields, portfolio, services,
-- hire requests with quotes, favorites, two-way reviews, configurable monetization settings, moderation.
-- Reuses: profiles, messages (chat), reports, Premium plan limits, admin log.

-- 1. Categories and subcategories -------------------------------------------------
create table if not exists public.creator_categories (
  key text primary key check (key ~ '^[a-z0-9_]{2,40}$'),
  parent text references public.creator_categories (key) on delete cascade,
  names jsonb not null default '{}'::jsonb,
  sort int not null default 100,
  enabled boolean not null default true
);
alter table public.creator_categories enable row level security;
revoke all on public.creator_categories from anon;
drop policy if exists cc_read on public.creator_categories; create policy cc_read on public.creator_categories for select to authenticated using (enabled or public.is_admin());
drop policy if exists cc_admin on public.creator_categories; create policy cc_admin on public.creator_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.creator_categories to authenticated;

insert into public.creator_categories (key, parent, names, sort) values
 ('content_creator', null, '{"en":"Content creators","fr":"Créateurs de contenu"}', 10),
 ('influencer', null, '{"en":"Influencers","fr":"Influenceurs"}', 20),
 ('musician', null, '{"en":"Musicians","fr":"Musiciens"}', 30),
 ('singer', null, '{"en":"Singers","fr":"Chanteurs"}', 40),
 ('dj', null, '{"en":"DJs","fr":"DJ"}', 50),
 ('dancer', null, '{"en":"Dancers","fr":"Danseurs"}', 60),
 ('actor', null, '{"en":"Actors","fr":"Acteurs"}', 70),
 ('model', null, '{"en":"Models","fr":"Mannequins"}', 80),
 ('comedian', null, '{"en":"Comedians","fr":"Humoristes"}', 90),
 ('photographer', null, '{"en":"Photographers","fr":"Photographes"}', 100),
 ('videographer', null, '{"en":"Videographers","fr":"Vidéastes"}', 110),
 ('graphic_designer', null, '{"en":"Graphic designers","fr":"Graphistes"}', 120),
 ('makeup_artist', null, '{"en":"Makeup artists","fr":"Maquilleurs"}', 130),
 ('event_host', null, '{"en":"Event hosts","fr":"Animateurs d’événements"}', 140),
 ('podcaster', null, '{"en":"Podcasters","fr":"Podcasteurs"}', 150),
 ('voice_artist', null, '{"en":"Voice artists","fr":"Voix off"}', 160),
 ('other_creative', null, '{"en":"Other creative professionals","fr":"Autres professionnels créatifs"}', 900)
on conflict (key) do nothing;
insert into public.creator_categories (key, parent, names, sort) values
 ('ugc', 'content_creator', '{"en":"UGC videos","fr":"Vidéos UGC"}', 10),
 ('reels', 'content_creator', '{"en":"Reels and short videos","fr":"Reels et vidéos courtes"}', 20),
 ('afrobeat', 'singer', '{"en":"Afrobeat","fr":"Afrobeat"}', 10),
 ('gospel', 'singer', '{"en":"Gospel","fr":"Gospel"}', 20),
 ('rnb', 'singer', '{"en":"R&B / Soul","fr":"R&B / Soul"}', 30),
 ('band', 'musician', '{"en":"Live band","fr":"Groupe live"}', 10),
 ('instrument', 'musician', '{"en":"Instrumentalist","fr":"Instrumentiste"}', 20),
 ('wedding_dj', 'dj', '{"en":"Wedding DJ","fr":"DJ de mariage"}', 10),
 ('club_dj', 'dj', '{"en":"Club DJ","fr":"DJ de club"}', 20),
 ('afro_dance', 'dancer', '{"en":"Afro dance","fr":"Danse afro"}', 10),
 ('traditional_dance', 'dancer', '{"en":"Traditional dance","fr":"Danse traditionnelle"}', 20),
 ('wedding_photo', 'photographer', '{"en":"Weddings","fr":"Mariages"}', 10),
 ('portrait_photo', 'photographer', '{"en":"Portraits","fr":"Portraits"}', 20),
 ('product_photo', 'photographer', '{"en":"Products","fr":"Produits"}', 30),
 ('music_video', 'videographer', '{"en":"Music videos","fr":"Clips musicaux"}', 10),
 ('promo_video', 'videographer', '{"en":"Promo videos","fr":"Vidéos promo"}', 20),
 ('logo_branding', 'graphic_designer', '{"en":"Logo and branding","fr":"Logo et identité"}', 10),
 ('bridal_makeup', 'makeup_artist', '{"en":"Bridal makeup","fr":"Maquillage de mariée"}', 10),
 ('mc', 'event_host', '{"en":"MC / Host","fr":"MC / Animateur"}', 10)
on conflict (key) do nothing;

-- 2. Professional profile ---------------------------------------------------------
create table if not exists public.creator_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  stage_name text not null default '' check (char_length(stage_name) <= 60),
  category text not null default 'other_creative',
  subcats text[] not null default '{}' check (cardinality(subcats) <= 8),
  bio text not null default '' check (char_length(bio) <= 600),
  country text not null default '' check (char_length(country) <= 60),
  city text not null default '' check (char_length(city) <= 80),
  languages text[] not null default '{}' check (cardinality(languages) <= 10),
  skills text[] not null default '{}' check (cardinality(skills) <= 15),
  social jsonb not null default '{}'::jsonb check (jsonb_typeof(social) = 'object' and char_length(social::text) <= 1500),
  experience text not null default '' check (char_length(experience) <= 1500),
  years_experience int check (years_experience is null or years_experience between 0 and 80),
  starting_price numeric(12, 2) check (starting_price is null or (starting_price >= 0 and starting_price < 1000000000)),
  currency text not null default '' check (char_length(currency) <= 12),
  price_contact boolean not null default true,
  availability text not null default 'available' check (availability in ('available', 'busy', 'unavailable')),
  work_mode text not null default 'both' check (work_mode in ('remote', 'in_person', 'both')),
  areas_served text[] not null default '{}' check (cardinality(areas_served) <= 15),
  looking_for text[] not null default '{}' check (cardinality(looking_for) <= 8),
  cover_path text check (cover_path is null or cover_path like user_id::text || '/%'),
  visibility jsonb not null default '{}'::jsonb check (jsonb_typeof(visibility) = 'object'),
  published boolean not null default false,
  hidden boolean not null default false,
  featured boolean not null default false,
  featured_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists creator_profiles_cat_idx on public.creator_profiles (category) where published and not hidden;

create or replace function public._creator_check() returns trigger language plpgsql as $$
declare k text; v text;
begin
  if not exists (select 1 from public.creator_categories c where c.key = new.category and c.parent is null) then raise exception 'bad_category'; end if;
  for k, v in select key, value from jsonb_each_text(new.social) loop
    if v !~* '^https?://[^ ]{3,255}$' then raise exception 'bad_link'; end if;
  end loop;
  if public._looks_sensitive(new.bio || ' ' || new.experience || ' ' || new.stage_name) then raise exception 'sensitive_data'; end if;
  new.updated_at := now();
  return new;
end; $$;
drop trigger if exists creator_profiles_check on public.creator_profiles;
create trigger creator_profiles_check before insert or update on public.creator_profiles for each row execute function public._creator_check();

alter table public.creator_profiles enable row level security;
revoke all on public.creator_profiles from anon, authenticated;
drop policy if exists cp_own on public.creator_profiles; create policy cp_own on public.creator_profiles for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists cp_ins on public.creator_profiles; create policy cp_ins on public.creator_profiles for insert to authenticated with check (user_id = auth.uid());
drop policy if exists cp_upd on public.creator_profiles; create policy cp_upd on public.creator_profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists cp_del on public.creator_profiles; create policy cp_del on public.creator_profiles for delete to authenticated using (user_id = auth.uid());
grant select, delete on public.creator_profiles to authenticated;
grant insert (user_id, stage_name, category, subcats, bio, country, city, languages, skills, social, experience, years_experience, starting_price, currency, price_contact, availability, work_mode, areas_served, looking_for, cover_path, visibility, published) on public.creator_profiles to authenticated;
grant update (stage_name, category, subcats, bio, country, city, languages, skills, social, experience, years_experience, starting_price, currency, price_contact, availability, work_mode, areas_served, looking_for, cover_path, visibility, published) on public.creator_profiles to authenticated;

create or replace function public._creator_visible(p_user uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.creator_profiles c where c.user_id = p_user and c.published and not c.hidden and not public.is_restricted(c.user_id));
$$;
revoke all on function public._creator_visible(uuid) from public, anon;
grant execute on function public._creator_visible(uuid) to authenticated;

-- 3. Favorites, reviews ---------------------------------------------------------
create table if not exists public.creator_favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  creator_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, creator_id)
);
alter table public.creator_favorites enable row level security;
revoke all on public.creator_favorites from anon;
drop policy if exists cf_all on public.creator_favorites; create policy cf_all on public.creator_favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, delete on public.creator_favorites to authenticated;

create table if not exists public.creator_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  creator_id uuid not null references public.profiles (id) on delete cascade,
  service_id uuid,
  need text not null check (char_length(need) between 3 and 120),
  description text not null check (char_length(description) between 10 and 2000),
  deadline date,
  location text not null default '' check (char_length(location) <= 120),
  budget numeric(12, 2) check (budget is null or (budget >= 0 and budget < 1000000000)),
  currency text not null default '' check (char_length(currency) <= 12),
  deliverables int check (deliverables is null or deliverables between 1 and 1000),
  attachments text[] not null default '{}' check (cardinality(attachments) <= 5),
  extra text not null default '' check (char_length(extra) <= 600),
  status text not null default 'new' check (status in ('new', 'quoted', 'accepted', 'delivered', 'completed', 'declined', 'cancelled')),
  quote_amount numeric(12, 2) check (quote_amount is null or (quote_amount >= 0 and quote_amount < 1000000000)),
  quote_currency text not null default '' check (char_length(quote_currency) <= 12),
  quote_note text not null default '' check (char_length(quote_note) <= 600),
  agreed_amount numeric(12, 2),
  fee_pct numeric(5, 2) not null default 0,
  fee_amount numeric(12, 2) not null default 0,
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'pending', 'paid', 'refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (customer_id <> creator_id)
);
create index if not exists creator_requests_creator_idx on public.creator_requests (creator_id, created_at desc);
create index if not exists creator_requests_customer_idx on public.creator_requests (customer_id, created_at desc);
drop trigger if exists cr_sensitive on public.creator_requests;
create trigger cr_sensitive before insert or update on public.creator_requests
  for each row execute function public._reject_sensitive('need', 'description', 'location', 'extra', 'quote_note');
alter table public.creator_requests enable row level security;
revoke all on public.creator_requests from anon, authenticated;
drop policy if exists creq_read on public.creator_requests; create policy creq_read on public.creator_requests for select to authenticated using (customer_id = auth.uid() or creator_id = auth.uid() or public.is_admin());
grant select on public.creator_requests to authenticated;

create table if not exists public.creator_reviews (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.creator_requests (id) on delete cascade,
  reviewer_id uuid not null references public.profiles (id) on delete cascade,
  reviewee_id uuid not null references public.profiles (id) on delete cascade,
  reviewer_role text not null check (reviewer_role in ('customer', 'creator')),
  rating int not null check (rating between 1 and 5),
  body text not null default '' check (char_length(body) <= 600),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  unique (request_id, reviewer_id)
);
drop trigger if exists crev_sensitive on public.creator_reviews;
create trigger crev_sensitive before insert on public.creator_reviews for each row execute function public._reject_sensitive('body');
alter table public.creator_reviews enable row level security;
revoke all on public.creator_reviews from anon, authenticated;
drop policy if exists crev_read on public.creator_reviews; create policy crev_read on public.creator_reviews for select to authenticated using (not hidden or public.is_admin());
grant select on public.creator_reviews to authenticated;

-- 4. Portfolio and services ---------------------------------------------------------
create table if not exists public.creator_portfolio (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('photo', 'video', 'audio', 'work')),
  title text not null default '' check (char_length(title) <= 120),
  description text not null default '' check (char_length(description) <= 600),
  media_path text check (media_path is null or media_path like owner_id::text || '/%'),
  link text check (link is null or link ~* '^https?://[^ ]{3,255}$'),
  post_id uuid references public.posts (id) on delete set null,
  brand text not null default '' check (char_length(brand) <= 80),
  year int check (year is null or year between 1950 and 2100),
  public boolean not null default true,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  check (kind = 'work' or media_path is not null or link is not null or post_id is not null)
);
create index if not exists creator_portfolio_owner_idx on public.creator_portfolio (owner_id, created_at desc);
create table if not exists public.creator_services (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  category text not null default 'other_creative',
  photos text[] not null default '{}' check (cardinality(photos) <= 5),
  video_link text check (video_link is null or video_link ~* '^https?://[^ ]{3,255}$'),
  price numeric(12, 2) check (price is null or (price >= 0 and price < 1000000000)),
  currency text not null default '' check (char_length(currency) <= 12),
  price_contact boolean not null default false,
  duration text not null default '' check (char_length(duration) <= 60),
  delivery text not null default '' check (char_length(delivery) <= 120),
  available_for text[] not null default '{}' check (cardinality(available_for) <= 10),
  country text not null default '' check (char_length(country) <= 60),
  city text not null default '' check (char_length(city) <= 80),
  remote boolean not null default false,
  requirements text not null default '' check (char_length(requirements) <= 600),
  active boolean not null default true,
  hidden boolean not null default false,
  promoted_until timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists creator_services_owner_idx on public.creator_services (owner_id, created_at desc);

create or replace function public._creator_item_check() returns trigger language plpgsql security definer set search_path = public as $$
declare p text; n int;
begin
  if tg_table_name = 'creator_portfolio' then
    if new.post_id is not null and not exists (select 1 from public.posts x where x.id = new.post_id and x.author_id = new.owner_id) then raise exception 'bad_post'; end if;
    if public._looks_sensitive(new.title || ' ' || new.description || ' ' || new.brand) then raise exception 'sensitive_data'; end if;
    if tg_op = 'INSERT' then
      select count(*) into n from public.creator_portfolio where owner_id = new.owner_id;
      if n >= public.plan_limit(new.owner_id, 'creator_portfolio') then raise exception 'plan_limit_creator_portfolio'; end if;
    end if;
  else
    foreach p in array new.photos loop
      if p not like new.owner_id::text || '/%' then raise exception 'bad_photo'; end if;
    end loop;
    if not exists (select 1 from public.creator_categories c where c.key = new.category) then raise exception 'bad_category'; end if;
    if public._looks_sensitive(new.title || ' ' || new.description || ' ' || new.requirements) then raise exception 'sensitive_data'; end if;
    if tg_op = 'INSERT' then
      select count(*) into n from public.creator_services where owner_id = new.owner_id;
      if n >= public.plan_limit(new.owner_id, 'creator_services') then raise exception 'plan_limit_creator_services'; end if;
    end if;
  end if;
  return new;
end; $$;
drop trigger if exists cport_check on public.creator_portfolio;
create trigger cport_check before insert or update on public.creator_portfolio for each row execute function public._creator_item_check();
drop trigger if exists csvc_check on public.creator_services;
create trigger csvc_check before insert or update on public.creator_services for each row execute function public._creator_item_check();

alter table public.creator_portfolio enable row level security;
alter table public.creator_services enable row level security;
revoke all on public.creator_portfolio, public.creator_services from anon, authenticated;
drop policy if exists cport_read on public.creator_portfolio; create policy cport_read on public.creator_portfolio for select to authenticated using (owner_id = auth.uid() or public.is_admin() or (public and not hidden and public._creator_visible(owner_id)));
drop policy if exists cport_ins on public.creator_portfolio; create policy cport_ins on public.creator_portfolio for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists cport_upd on public.creator_portfolio; create policy cport_upd on public.creator_portfolio for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists cport_del on public.creator_portfolio; create policy cport_del on public.creator_portfolio for delete to authenticated using (owner_id = auth.uid() or public.is_admin());
drop policy if exists csvc_read on public.creator_services; create policy csvc_read on public.creator_services for select to authenticated using (owner_id = auth.uid() or public.is_admin() or (active and not hidden and public._creator_visible(owner_id)));
drop policy if exists csvc_ins on public.creator_services; create policy csvc_ins on public.creator_services for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists csvc_upd on public.creator_services; create policy csvc_upd on public.creator_services for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists csvc_del on public.creator_services; create policy csvc_del on public.creator_services for delete to authenticated using (owner_id = auth.uid() or public.is_admin());
grant select, delete on public.creator_portfolio, public.creator_services to authenticated;
grant insert (owner_id, kind, title, description, media_path, link, post_id, brand, year, public) on public.creator_portfolio to authenticated;
grant update (kind, title, description, media_path, link, post_id, brand, year, public) on public.creator_portfolio to authenticated;
grant insert (owner_id, title, description, category, photos, video_link, price, currency, price_contact, duration, delivery, available_for, country, city, remote, requirements, active) on public.creator_services to authenticated;
grant update (title, description, category, photos, video_link, price, currency, price_contact, duration, delivery, available_for, country, city, remote, requirements, active) on public.creator_services to authenticated;

-- plan limits for creators (editable in Admin > Premium > Limits)
alter table public.plan_limits drop constraint if exists plan_limits_key_check;
alter table public.plan_limits add constraint plan_limits_key_check check (key in ('listings', 'payment_methods', 'live_rooms_month', 'live_minutes', 'vsla_groups', 'vsla_members', 'featured_month', 'export', 'creator_services', 'creator_portfolio'));
insert into public.plan_limits (plan, key, value) values
  ('free', 'creator_services', 5), ('premium', 'creator_services', 50),
  ('free', 'creator_portfolio', 20), ('premium', 'creator_portfolio', 200)
on conflict do nothing;

-- 5. Public cards: what a visitor may see (respects the creator's visibility choices) -------
create or replace function public._vis(v jsonb, k text) returns boolean language sql immutable as $$ select coalesce((v ->> k)::boolean, true); $$;

create or replace view public.creator_cards as
select c.user_id, c.stage_name, p.handle, p.display_name, p.avatar_url, c.cover_path, c.category, c.subcats, c.bio,
  case when public._vis(c.visibility, 'location') then c.country else '' end as country,
  case when public._vis(c.visibility, 'location') then c.city else '' end as city,
  case when public._vis(c.visibility, 'languages') then c.languages else '{}'::text[] end as languages,
  c.skills,
  case when public._vis(c.visibility, 'social') then c.social else '{}'::jsonb end as social,
  case when public._vis(c.visibility, 'experience') then c.experience else '' end as experience,
  case when public._vis(c.visibility, 'experience') then c.years_experience end as years_experience,
  case when public._vis(c.visibility, 'pricing') then c.starting_price end as starting_price,
  case when public._vis(c.visibility, 'pricing') then c.currency else '' end as currency,
  case when public._vis(c.visibility, 'pricing') then c.price_contact else true end as price_contact,
  c.availability, c.work_mode,
  case when public._vis(c.visibility, 'areas') then c.areas_served else '{}'::text[] end as areas_served,
  c.looking_for,
  (c.featured and (c.featured_until is null or c.featured_until > now())) as featured,
  c.created_at,
  (select round(avg(r.rating)::numeric, 2) from public.creator_reviews r where r.reviewee_id = c.user_id and r.reviewer_role = 'customer' and not r.hidden) as avg_rating,
  (select count(*)::int from public.creator_reviews r where r.reviewee_id = c.user_id and r.reviewer_role = 'customer' and not r.hidden) as review_count,
  exists (select 1 from public.creator_favorites f where f.user_id = auth.uid() and f.creator_id = c.user_id) as is_fav
from public.creator_profiles c join public.profiles p on p.id = c.user_id
where public._creator_visible(c.user_id);
revoke all on public.creator_cards from anon;
grant select on public.creator_cards to authenticated;

-- 6. Hire requests: create, quote, accept, deliver, complete -------------------------------
create or replace function public.create_creator_request(p_creator uuid, p_service uuid, p_need text, p_description text, p_deadline date, p_location text, p_budget numeric, p_currency text, p_deliverables int, p_attachments text[], p_extra text)
returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); id uuid; a text;
begin
  if me is null then raise exception 'not_signed_in'; end if;
  if me = p_creator then raise exception 'own_profile'; end if;
  if not public._creator_visible(p_creator) then raise exception 'creator_unavailable'; end if;
  if p_service is not null and not exists (select 1 from public.creator_services s where s.id = p_service and s.owner_id = p_creator and s.active and not s.hidden) then raise exception 'bad_service'; end if;
  if (select count(*) from public.creator_requests where customer_id = me and created_at > now() - interval '1 day') >= 10 then raise exception 'rate_limited'; end if;
  foreach a in array coalesce(p_attachments, '{}') loop
    if a not like me::text || '/%' then raise exception 'bad_file'; end if;
  end loop;
  insert into public.creator_requests (customer_id, creator_id, service_id, need, description, deadline, location, budget, currency, deliverables, attachments, extra)
  values (me, p_creator, p_service, left(trim(p_need), 120), left(trim(p_description), 2000), p_deadline, left(coalesce(p_location, ''), 120), p_budget, left(coalesce(p_currency, ''), 12), p_deliverables, coalesce(p_attachments, '{}'), left(coalesce(p_extra, ''), 600))
  returning creator_requests.id into id;
  return id;
end; $$;
revoke all on function public.create_creator_request(uuid, uuid, text, text, date, text, numeric, text, int, text[], text) from public, anon;
grant execute on function public.create_creator_request(uuid, uuid, text, text, date, text, numeric, text, int, text[], text) to authenticated;

create or replace function public.creator_request_step(p_id uuid, p_action text, p_amount numeric default null, p_currency text default '', p_note text default '')
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r public.creator_requests; pct numeric := 0; cfg jsonb; fee numeric := 0; amt numeric;
begin
  select * into r from public.creator_requests where id = p_id for update;
  if not found or me is null or me not in (r.customer_id, r.creator_id) then raise exception 'not_found'; end if;
  if me = r.creator_id then
    if p_action = 'decline' and r.status in ('new', 'quoted') then update public.creator_requests set status = 'declined', updated_at = now() where id = p_id;
    elsif p_action = 'quote' and r.status in ('new', 'quoted') then
      if p_amount is null or p_amount < 0 then raise exception 'bad_amount'; end if;
      update public.creator_requests set status = 'quoted', quote_amount = p_amount, quote_currency = left(coalesce(p_currency, ''), 12), quote_note = left(coalesce(p_note, ''), 600), updated_at = now() where id = p_id;
    elsif p_action = 'accept' and r.status = 'new' then update public.creator_requests set status = 'accepted', agreed_amount = r.budget, updated_at = now() where id = p_id;
    elsif p_action = 'deliver' and r.status = 'accepted' then update public.creator_requests set status = 'delivered', updated_at = now() where id = p_id;
    elsif p_action = 'cancel' and r.status = 'accepted' then update public.creator_requests set status = 'cancelled', updated_at = now() where id = p_id;
    else raise exception 'bad_status'; end if;
  else
    if p_action = 'accept_quote' and r.status = 'quoted' then update public.creator_requests set status = 'accepted', agreed_amount = r.quote_amount, updated_at = now() where id = p_id;
    elsif p_action = 'cancel' and r.status in ('new', 'quoted', 'accepted') then update public.creator_requests set status = 'cancelled', updated_at = now() where id = p_id;
    elsif p_action = 'complete' and r.status in ('accepted', 'delivered') then
      select value into cfg from public.marketplace_settings where key = 'commission';
      if coalesce((cfg ->> 'enabled')::boolean, false) then pct := coalesce((cfg ->> 'pct')::numeric, 0); end if;
      amt := coalesce(r.agreed_amount, 0);
      fee := round(amt * pct / 100, 2);
      update public.creator_requests set status = 'completed', fee_pct = pct, fee_amount = fee, updated_at = now() where id = p_id;
    else raise exception 'bad_status'; end if;
  end if;
  return p_action;
end; $$;
revoke all on function public.creator_request_step(uuid, text, numeric, text, text) from public, anon;
grant execute on function public.creator_request_step(uuid, text, numeric, text, text) to authenticated;

create or replace function public.creator_requests_mine()
returns table (id uuid, role text, other_id uuid, other_name text, other_handle text, service_title text, need text, description text, deadline date, location text,
               budget numeric, currency text, deliverables int, attachments text[], extra text, status text, quote_amount numeric, quote_currency text, quote_note text,
               agreed_amount numeric, reviewed boolean, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select r.id, case when r.creator_id = auth.uid() then 'creator' else 'customer' end,
         o.id, coalesce(nullif(cp.stage_name, ''), o.display_name), o.handle,
         (select s.title from public.creator_services s where s.id = r.service_id),
         r.need, r.description, r.deadline, r.location, r.budget, r.currency, r.deliverables, r.attachments, r.extra, r.status,
         r.quote_amount, r.quote_currency, r.quote_note, r.agreed_amount,
         exists (select 1 from public.creator_reviews v where v.request_id = r.id and v.reviewer_id = auth.uid()), r.created_at
    from public.creator_requests r
    join public.profiles o on o.id = case when r.creator_id = auth.uid() then r.customer_id else r.creator_id end
    left join public.creator_profiles cp on cp.user_id = o.id and r.customer_id = auth.uid()
   where auth.uid() in (r.customer_id, r.creator_id)
   order by r.created_at desc limit 200;
$$;
revoke all on function public.creator_requests_mine() from public, anon;
grant execute on function public.creator_requests_mine() to authenticated;

create or replace function public.review_creator_request(p_id uuid, p_rating int, p_body text default '')
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r public.creator_requests; role text; other uuid;
begin
  select * into r from public.creator_requests where id = p_id;
  if not found or me is null or me not in (r.customer_id, r.creator_id) then raise exception 'not_found'; end if;
  if r.status <> 'completed' then raise exception 'not_completed'; end if;
  role := case when me = r.customer_id then 'customer' else 'creator' end;
  other := case when me = r.customer_id then r.creator_id else r.customer_id end;
  insert into public.creator_reviews (request_id, reviewer_id, reviewee_id, reviewer_role, rating, body) values (p_id, me, other, role, p_rating, left(coalesce(p_body, ''), 600));
  return 'ok';
exception when unique_violation then raise exception 'already_reviewed';
end; $$;
revoke all on function public.review_creator_request(uuid, int, text) from public, anon;
grant execute on function public.review_creator_request(uuid, int, text) to authenticated;

create or replace function public.creator_reviews_list(p_user uuid, p_role text default 'customer')
returns table (id uuid, rating int, body text, reviewer_name text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select v.id, v.rating, v.body, p.display_name, v.created_at from public.creator_reviews v join public.profiles p on p.id = v.reviewer_id
   where v.reviewee_id = p_user and v.reviewer_role = p_role and not v.hidden order by v.created_at desc limit 50;
$$;
revoke all on function public.creator_reviews_list(uuid, text) from public, anon;
grant execute on function public.creator_reviews_list(uuid, text) to authenticated;

create or replace function public.creator_alerts() returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from public.creator_requests where (creator_id = auth.uid() and status = 'new') or (customer_id = auth.uid() and status = 'quoted');
$$;
revoke all on function public.creator_alerts() from public, anon;
grant execute on function public.creator_alerts() to authenticated;

-- 7. Monetization settings (configurable by admin, not enforced yet) -------------------------
create table if not exists public.marketplace_settings (key text primary key, value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
alter table public.marketplace_settings enable row level security;
revoke all on public.marketplace_settings from anon;
drop policy if exists ms_read on public.marketplace_settings; create policy ms_read on public.marketplace_settings for select to authenticated using (true);
grant select on public.marketplace_settings to authenticated;
insert into public.marketplace_settings (key, value) values
  ('commission', '{"enabled": false, "pct": 0}'),
  ('creator_premium', '{"enabled": false, "amount": 0, "currency": "USD"}'),
  ('featured_creator', '{"enabled": false, "amount": 0, "currency": "USD", "days": 30}'),
  ('promoted_service', '{"enabled": false, "amount": 0, "currency": "USD", "days": 7}'),
  ('sponsored_opportunity', '{"enabled": false, "amount": 0, "currency": "USD", "days": 14}'),
  ('business_subscription', '{"enabled": false, "amount": 0, "currency": "USD"}'),
  ('lead_fee', '{"enabled": false, "amount": 0, "currency": "USD"}')
on conflict (key) do nothing;

-- 8. Admin: moderation and management --------------------------------------------------------
create or replace function public.admin_creators(p_q text default '', p_filter text default 'all')
returns table (user_id uuid, name text, handle text, category text, country text, published boolean, hidden boolean, featured boolean, featured_until timestamptz,
               services int, portfolio int, requests int, open_reports int, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
declare q text := '%' || replace(replace(coalesce(p_q, ''), '%', ''), '_', '') || '%';
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
  select * from (
    select c.user_id as uid, coalesce(nullif(c.stage_name, ''), p.display_name) as nm, p.handle as hd, c.category as cat, c.country as ctry, c.published as pub, c.hidden as hid, c.featured as feat, c.featured_until as fu,
      (select count(*)::int from public.creator_services s where s.owner_id = c.user_id) as sv,
      (select count(*)::int from public.creator_portfolio x where x.owner_id = c.user_id) as pf,
      (select count(*)::int from public.creator_requests r where r.creator_id = c.user_id) as rq,
      (select count(*)::int from public.reports r where r.resolved_at is null and r.target_type = 'creator' and r.target_id = c.user_id) as open_reports,
      c.created_at as created
    from public.creator_profiles c join public.profiles p on p.id = c.user_id
    where p.handle ilike q or p.display_name ilike q or c.stage_name ilike q
  ) t
  where p_filter = 'all' or (p_filter = 'reported' and t.open_reports > 0) or (p_filter = 'hidden' and t.hid) or (p_filter = 'featured' and t.feat)
  order by t.open_reports desc, t.created desc limit 100;
end; $$;
revoke all on function public.admin_creators(text, text) from public, anon;
grant execute on function public.admin_creators(text, text) to authenticated;

create or replace function public.admin_creator_set(p_user uuid, p_hidden boolean, p_featured boolean, p_days int default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.creator_profiles set hidden = p_hidden, featured = p_featured,
    featured_until = case when p_featured and coalesce(p_days, 0) > 0 then now() + make_interval(days => p_days) else null end where user_id = p_user;
  perform public.log_admin('creator_set', 'creator', p_user, 'hidden=' || p_hidden || ' featured=' || p_featured);
end; $$;
revoke all on function public.admin_creator_set(uuid, boolean, boolean, int) from public, anon;
grant execute on function public.admin_creator_set(uuid, boolean, boolean, int) to authenticated;

create or replace function public.admin_creator_items(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'services', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'title', s.title, 'hidden', s.hidden, 'promoted_until', s.promoted_until) order by s.created_at desc) from public.creator_services s where s.owner_id = p_user), '[]'::jsonb),
    'portfolio', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'kind', x.kind, 'hidden', x.hidden) order by x.created_at desc) from public.creator_portfolio x where x.owner_id = p_user), '[]'::jsonb),
    'reviews', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'rating', v.rating, 'body', v.body, 'role', v.reviewer_role, 'hidden', v.hidden) order by v.created_at desc) from public.creator_reviews v where v.reviewee_id = p_user), '[]'::jsonb));
end; $$;
revoke all on function public.admin_creator_items(uuid) from public, anon;
grant execute on function public.admin_creator_items(uuid) to authenticated;

create or replace function public.admin_item_set(p_kind text, p_id uuid, p_hidden boolean, p_promoted_days int default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if p_kind = 'service' then update public.creator_services set hidden = p_hidden, promoted_until = case when coalesce(p_promoted_days, 0) > 0 then now() + make_interval(days => p_promoted_days) else null end where id = p_id;
  elsif p_kind = 'portfolio' then update public.creator_portfolio set hidden = p_hidden where id = p_id;
  elsif p_kind = 'review' then update public.creator_reviews set hidden = p_hidden where id = p_id;
  else raise exception 'bad_kind'; end if;
  perform public.log_admin('item_set', p_kind, p_id, 'hidden=' || p_hidden);
end; $$;
revoke all on function public.admin_item_set(text, uuid, boolean, int) from public, anon;
grant execute on function public.admin_item_set(text, uuid, boolean, int) to authenticated;

create or replace function public.admin_creator_requests(p_status text default '')
returns table (id uuid, customer text, creator text, need text, status text, agreed_amount numeric, currency text, fee_pct numeric, fee_amount numeric, payment_status text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query select r.id, c.display_name, k.display_name, r.need, r.status, r.agreed_amount, coalesce(nullif(r.quote_currency, ''), r.currency), r.fee_pct, r.fee_amount, r.payment_status, r.created_at
    from public.creator_requests r join public.profiles c on c.id = r.customer_id join public.profiles k on k.id = r.creator_id
   where p_status = '' or r.status = p_status order by r.created_at desc limit 200;
end; $$;
revoke all on function public.admin_creator_requests(text) from public, anon;
grant execute on function public.admin_creator_requests(text) to authenticated;

create or replace function public.admin_market_setting(p_key text, p_value jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.marketplace_settings set value = p_value, updated_at = now() where key = p_key;
  if not found then raise exception 'bad_key'; end if;
  perform public.log_admin('market_setting', 'setting', null, p_key);
end; $$;
revoke all on function public.admin_market_setting(text, jsonb) from public, anon;
grant execute on function public.admin_market_setting(text, jsonb) to authenticated;

-- Reports: creators can be reported (profile page, services and portfolio), reviewed in the existing Reports tab.
alter table public.reports drop constraint if exists reports_target_type_check;
alter table public.reports add constraint reports_target_type_check
  check (target_type in ('post', 'profile', 'battle', 'group', 'message', 'opportunity', 'listing', 'creator'));

create or replace function public.admin_reports(p_status text default 'open', p_limit integer default 100)
returns table (target_type text, target_id uuid, report_count integer, last_at timestamptz, reason text, resolved boolean,
               resolution text, preview text, owner_id uuid, owner_name text, owner_status text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
  with g as (
    select r.target_type as tt, r.target_id as tid, count(*)::int as n, max(r.created_at) as last_at,
           (array_agg(r.reason order by r.created_at desc))[1] as reason,
           bool_and(r.resolved_at is not null) as resolved, max(r.resolution) as resolution
      from public.reports r group by r.target_type, r.target_id
  ), t as (
    select g.*,
      case g.tt
        when 'post' then (select x.title from public.posts x where x.id = g.tid)
        when 'profile' then (select x.display_name from public.profiles x where x.id = g.tid)
        when 'battle' then (select x.title from public.battles x where x.id = g.tid)
        when 'group' then (select x.name from public.groups x where x.id = g.tid)
        when 'message' then (select left(x.body, 120) from public.chat_messages x where x.id = g.tid)
        when 'opportunity' then (select x.title from public.opportunities x where x.id = g.tid)
        when 'listing' then (select x.title from public.market_listings x where x.id = g.tid)
        when 'creator' then (select coalesce(nullif(x.stage_name, ''), 'Creator') from public.creator_profiles x where x.user_id = g.tid)
      end as preview,
      case g.tt
        when 'post' then (select x.author_id from public.posts x where x.id = g.tid)
        when 'profile' then g.tid
        when 'battle' then (select x.host_id from public.battles x where x.id = g.tid)
        when 'group' then (select x.owner_id from public.groups x where x.id = g.tid)
        when 'message' then (select x.author_id from public.chat_messages x where x.id = g.tid)
        when 'opportunity' then (select x.author_id from public.opportunities x where x.id = g.tid)
        when 'listing' then (select x.seller_id from public.market_listings x where x.id = g.tid)
        when 'creator' then g.tid
      end as oid
    from g
  )
  select t.tt, t.tid, t.n, t.last_at, t.reason, t.resolved, t.resolution, t.preview, t.oid, p.display_name,
         (select r.status from public.user_restrictions r where r.user_id = t.oid and public.is_restricted(r.user_id))
    from t left join public.profiles p on p.id = t.oid
   where p_status = 'all' or (p_status = 'open' and not t.resolved) or (p_status = 'resolved' and t.resolved)
   order by t.last_at desc limit least(greatest(p_limit, 1), 300);
end; $$;
revoke all on function public.admin_reports(text, integer) from public, anon;
grant execute on function public.admin_reports(text, integer) to authenticated;
