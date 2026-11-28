-- update-67: a creator can use a different picture on the marketplace than on the social profile.
alter table public.creator_profiles add column if not exists photo_path text
  check (photo_path is null or photo_path like user_id::text || '/%');
grant insert (photo_path) on public.creator_profiles to authenticated;
grant update (photo_path) on public.creator_profiles to authenticated;

-- Same card as before, with one extra column at the end.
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
  exists (select 1 from public.creator_favorites f where f.user_id = auth.uid() and f.creator_id = c.user_id) as is_fav,
  c.photo_path
from public.creator_profiles c join public.profiles p on p.id = c.user_id
where public._creator_visible(c.user_id);
revoke all on public.creator_cards from anon;
grant select on public.creator_cards to authenticated;
