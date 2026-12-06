-- update-70: security hardening. Safe to run more than once.
--  1. Functions that only signed-in people use can no longer be called by signed-out visitors.
--  2. Social links of creator profiles must be real web addresses (http or https).
do $$
declare
  r record;
  names text[] := array[
    '_creator_item_check','_limit_group_methods','_limit_listings','_limit_methods','_limit_vsla_groups','_limit_vsla_members',
    'admin_referral_approve','admin_referral_approve_ready','admin_referral_block','admin_referral_list','admin_referral_mark_paid',
    'admin_referral_pause','admin_referral_payouts','admin_referral_reject','admin_referral_restore','admin_referral_settings',
    'admin_referral_summary','admin_verifications','admin_verify_user','claim_referral','order_cancel','order_seller_step',
    'referral_set_payout','referral_stats','trg_notifications_cap','trg_notify_battle','trg_notify_event','trg_notify_follow',
    'trg_notify_group_message','trg_notify_like','trg_notify_live','trg_notify_message','trg_notify_message_read','trg_notify_poll',
    'trg_notify_post','vsla_add_guest','vsla_agent_submit','vsla_decide_request','vsla_delete_group','vsla_is_admin','vsla_join',
    'vsla_leave','vsla_post_message','vsla_remove_member','vsla_request_loan','vsla_set_role','vsla_set_social','vsla_update_member'];
begin
  for r in
    select p.oid::regprocedure as sig, (p.prorettype = 'trigger'::regtype) as is_trigger
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = any(names)
  loop
    execute format('revoke all on function %s from public, anon', r.sig);
    if not r.is_trigger then execute format('grant execute on function %s to authenticated', r.sig); end if;
  end loop;
end $$;

create or replace function public._social_ok(s jsonb) returns boolean language sql immutable as $$
  select jsonb_typeof(s) = 'object' and not exists (
    select 1 from jsonb_each_text(s) e where e.value <> '' and e.value !~* '^https?://[^[:space:]]{3,255}$'
  )
$$;
alter table public.creator_profiles drop constraint if exists creator_social_urls_ck;
alter table public.creator_profiles add constraint creator_social_urls_ck check (public._social_ok(social)) not valid;
