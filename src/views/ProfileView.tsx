import { notifyEvent } from '../lib/notifyEvent';
import { EMAIL_PREFS, EMAIL_PREF_KEYS, emailPref } from '../lib/emailPrefsText';
import { FEATURES } from '../lib/features';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Pencil } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { loadPosts } from '../lib/data';
import { compressImage, resizeCover } from '../lib/media';
import { CACHE_SECONDS, startUpload } from '../lib/upload';
import { fileExt, isActiveStatus } from '../lib/format';
import { isSafe } from '../lib/moderation';
import type { Post, Profile } from '../lib/types';
import { useAuth } from '../state/Auth';
import { useI18n } from '../state/I18n';
import { useRouter } from '../state/Router';
import { useToast } from '../state/Toast';
import { ShareButton } from '../components/ShareButton';
import { PostGrid } from '../components/PostGrid';
import { ReportButton } from '../components/ReportButton';
import { PayDialog } from '../components/PayDialog';
import { SellerReviews } from '../components/Reviews';
import { ORDERS } from '../lib/ordersText';
import { GUIDE } from '../lib/premiumGuideText';
import { creatorWords } from '../lib/creators';
import { SignInCard } from '../components/AuthScreens';
import { StatusViewer } from '../components/StatusViewer';
import { useLegal } from '../state/Legal';
import { Avatar, Empty, Loading, LoadMore, Spinner } from '../components/ui';
import { isR2Path, publicFilePath, publicUrl } from '../lib/storage';
import { Tx } from '../components/Tx';

const PAGE = 8;

export function ProfileView({ id }: { id?: string }) {
  const { user, profile: mine } = useAuth();
  const targetId = id ?? user?.id;
  if (!targetId) return <SignInCard />;
  const own = Boolean(user && targetId === user.id);
  return <ProfileBody key={targetId} targetId={targetId} own={own} mine={mine} />;
}

function ProfileBody({ targetId, own, mine }: { targetId: string; own: boolean; mine: Profile | null }) {
  const { user, ensureAuth, blocked, refreshBlocked } = useAuth();
  const { t, lang } = useI18n();
  const { toast } = useToast();
  const { go } = useRouter();
  const [canPay, setCanPay] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(own ? mine : null);
  const [missing, setMissing] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [moreBusy, setMoreBusy] = useState(false);
  const [followers, setFollowers] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [viewStatus, setViewStatus] = useState(false);

  useEffect(() => {
    if (own) return setProfile(mine);
    supabase.from('profiles').select('*').eq('id', targetId).maybeSingle().then(({ data }) => {
      if (data) setProfile(data as Profile);
      else setMissing(true);
    });
  }, [own, mine, targetId]);

  const loadCounts = useCallback(async () => {
    const [a, b, c] = await Promise.all([
      supabase.from('follows').select('*', { count: 'exact', head: true }).eq('followee_id', targetId),
      supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', targetId),
      user && !own ? supabase.from('follows').select('followee_id').eq('follower_id', user.id).eq('followee_id', targetId).maybeSingle() : Promise.resolve({ data: null }),
    ]);
    setFollowers(a.count ?? 0);
    setFollowingCount(b.count ?? 0);
    setIsFollowing(Boolean(c.data));
  }, [targetId, user, own]);

  useEffect(() => {
    loadCounts();
  }, [loadCounts]);
  useEffect(() => {
    if (own || !user) { setCanPay(false); return; }
    void supabase.rpc('seller_flags', { p_ids: [targetId] }).then(({ data }) => setCanPay(Array.isArray(data) && Boolean((data as Array<{ payable: boolean }>)[0]?.payable)));
  }, [own, user, targetId]);

  useEffect(() => {
    let off = false;
    setLoadingPosts(true);
    loadPosts(user?.id ?? null, { authorId: targetId, limit: PAGE })
      .then((rows) => {
        if (off) return;
        setPosts(rows);
        setHasMore(rows.length === PAGE);
      })
      .finally(() => !off && setLoadingPosts(false));
    return () => {
      off = true;
    };
  }, [targetId, user]);

  const more = async () => {
    setMoreBusy(true);
    try {
      const rows = await loadPosts(user?.id ?? null, { authorId: targetId, from: posts.length, limit: PAGE });
      setPosts((p) => [...p, ...rows]);
      setHasMore(rows.length === PAGE);
    } finally {
      setMoreBusy(false);
    }
  };

  const toggleFollow = async () => {
    if (!ensureAuth() || !user) return;
    const { error } = isFollowing
      ? await supabase.from('follows').delete().match({ follower_id: user.id, followee_id: targetId })
      : await supabase.from('follows').insert({ follower_id: user.id, followee_id: targetId });
    if (error) return toast(t('error_generic'), 'error');
    if (!isFollowing) notifyEvent('follower', targetId);
    loadCounts();
  };

  const isBlocked = blocked.includes(targetId);
  const toggleBlock = async () => {
    if (!ensureAuth() || !user) return;
    const { error } = isBlocked
      ? await supabase.from('blocks').delete().match({ blocker_id: user.id, blocked_id: targetId })
      : await supabase.from('blocks').insert({ blocker_id: user.id, blocked_id: targetId });
    if (error) return toast(t('error_generic'), 'error');
    await refreshBlocked();
    toast(t(isBlocked ? 'unblocked_toast' : 'blocked_toast'));
  };

  if (missing) return <Empty text={t('profile_not_found')} />;
  if (!profile) return <Loading />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="card overflow-hidden !p-0">
        <div className="h-20 w-full bg-gradient-to-br from-[#fff1ea] via-[#fbd9ca] to-[#f4b9a3] sm:h-28">
          {profile.cover_url && <img src={profile.cover_url} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />}
        </div>
        <div className="flex flex-wrap items-start gap-3 px-3 pb-3 sm:px-4">
        <div className="-mt-8 shrink-0 rounded-full bg-white p-0.5"><Avatar p={profile} size={64} /></div>
        <div className="min-w-0 flex-1 pt-2">
          <h1 className="text-lg font-bold">{profile.display_name}</h1>
          <p className="text-xs text-zinc-500">@{profile.handle}{profile.generation ? ` · ${profile.generation}` : ''}</p>
          {isActiveStatus(profile) && (
            <div className="mt-2 flex items-center gap-3">
              {profile.status_image_url && (
                <button type="button" onClick={() => setViewStatus(true)} aria-label={t('view_status')}>
                  <img src={profile.status_image_url} alt="" className="h-16 w-16 rounded-xl object-cover" loading="lazy" />
                </button>
              )}
              {profile.status_text && <p className="text-sm text-accent">{profile.status_text}</p>}
            </div>
          )}
          {profile.bio && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-zinc-700"><Tx text={profile.bio} enabled={!own} /></p>}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="whitespace-nowrap text-[11px] text-zinc-500">{t('followers_n', { n: followers })} · {t('following_n', { n: followingCount })}</p>
            <ShareButton type="profile" id={targetId} title={profile.display_name} />
          </div>
        </div>
        <SellerReviews sellerId={targetId} />
        {!own && (
          <div className="flex flex-wrap gap-2 pt-2">
            <button type="button" className={`btn btn-sm ${isFollowing ? 'btn-ghost' : 'btn-primary'}`} onClick={toggleFollow}>{isFollowing ? t('unfollow') : t('follow')}</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => (ensureAuth() ? go('messages', targetId) : undefined)}>{t('message')}</button>
            {canPay && <button type="button" className="btn btn-primary btn-sm" onClick={() => setPayOpen(true)}>{ORDERS[lang].support}</button>}
            <button type="button" className="btn btn-ghost btn-sm" onClick={toggleBlock}>{isBlocked ? t('unblock') : t('block')}</button>
            <ReportButton targetType="profile" targetId={targetId} />
          </div>
        )}
        {payOpen && profile && <PayDialog target={{ sellerId: targetId, sellerName: profile.display_name }} onClose={() => setPayOpen(false)} />}
        </div>
      </header>


      <section className="space-y-4">
        <h2 className="text-base font-semibold">{t('posts')}</h2>
        {loadingPosts ? <Loading /> : posts.length === 0 ? (
          <Empty text={t('no_posts_yet')}>
            {own && <button type="button" className="btn btn-primary" onClick={() => go('create', 'post')}>{t('create_post')}</button>}
          </Empty>
        ) : (
          <PostGrid
            posts={posts}
            onChange={(next) => setPosts((l) => l.map((x) => (x.id === next.id ? next : x)))}
            onDelete={(pid) => setPosts((l) => l.filter((x) => x.id !== pid))}
          />
        )}
        <LoadMore show={hasMore} busy={moreBusy} onClick={more} label={t('load_more')} />
      </section>
      {viewStatus && <StatusViewer person={profile} onClose={() => setViewStatus(false)} />}
      {own && (
        <div className="card flex flex-wrap gap-2">
          <PictureButtons profile={profile} />
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('creators', 'me')}>{creatorWords(lang).myDash}</button>
          {FEATURES.premium && <button type="button" className="btn btn-primary btn-sm" onClick={() => go('premium')}>{GUIDE[lang].cardGoPremium}</button>}
          {FEATURES.orders && <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('orders', 'methods')}>{GUIDE[lang].cardGetPaid}</button>}
          {FEATURES.orders && <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('orders')}>{GUIDE[lang].cardOrders}</button>}
        </div>
      )}
      {own && <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('settings')}>{t('settings')}</button>}
    </div>
  );
}

/** Change the profile picture and the cover picture of the social profile. */
export function PictureButtons({ profile }: { profile: Profile }) {
  const { user, updateProfile } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const [uploading, setUploading] = useState<null | 'avatar' | 'cover'>(null);
  void profile;
  const uploadImage = async (file: File | undefined, kind: 'avatar' | 'cover') => {
    if (!file || !user) return;
    setUploading(kind);
    let small: File;
    try { small = kind === 'cover' ? await resizeCover(file) : await compressImage(file, 256, 0.8); } catch { setUploading(null); return toast(t('err_file_unreadable'), 'error'); } // covers are cropped to 3:1; avatars show at 30-80 px: keep them tiny
    if (small.size > 2 * 1024 * 1024) { setUploading(null); return toast(t('err_avatar_big'), 'error'); }
    const path = publicFilePath(user.id, `${kind}-${Date.now()}.${fileExt(small.name)}`);
    if (isR2Path(path)) {
      try { await startUpload({ bucket: 'avatars', path, file: small }).done; } catch { setUploading(null); return toast(t('err_upload'), 'error'); }
    } else {
      const { error } = await supabase.storage.from('avatars').upload(path, small, { contentType: small.type, upsert: false, cacheControl: CACHE_SECONDS });
      if (error) {
        setUploading(null);
        return toast(t('err_upload'), 'error');
      }
    }
    try {
      const url = isR2Path(path) ? publicUrl('avatars', path) : supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
      await updateProfile(kind === 'cover' ? { cover_url: url } : { avatar_url: url });
    } catch (err) {
      // The picture is stored but the profile could not point to it: almost always because supabase/update-31.sql was not run yet.
      toast(kind === 'cover' ? `${t('error_generic')} (cover_url: ${(err as { message?: string }).message ?? ''})` : t('error_generic'), 'error');
    }
    setUploading(null);
  };
  return (
    <div className="flex flex-wrap gap-2">
      <label className="btn btn-ghost btn-sm cursor-pointer">
        {uploading === 'avatar' && <Spinner />}
        {t('change_avatar')}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { void uploadImage(e.target.files?.[0], 'avatar'); e.target.value = ''; }} />
      </label>
      <label className="btn btn-ghost btn-sm cursor-pointer">
        {uploading === 'cover' && <Spinner />}
        {t('change_cover')}
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => { void uploadImage(e.target.files?.[0], 'cover'); e.target.value = ''; }} />
      </label>
    </div>
  );
}

export function OwnSettings({ profile }: { profile: Profile }) {
  const { updateProfile } = useAuth();
  const { t, lang } = useI18n();
  const { toast } = useToast();
  const { openLegal } = useLegal();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [bio, setBio] = useState(profile.bio);
  const [generation, setGeneration] = useState(profile.generation);
  const [dmPolicy, setDmPolicy] = useState(profile.dm_policy);
  const [saving, setSaving] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSafe(displayName) || !isSafe(bio)) return toast(t('blocked_content'), 'error');
    setSaving(true);
    try {
      await updateProfile({ display_name: displayName.trim(), bio: bio.trim(), generation, dm_policy: dmPolicy });
      toast(t('profile_saved'));
      setEditing(false);
    } catch {
      toast(t('error_generic'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
      <section className="card space-y-3 !p-3 text-sm sm:!p-4" aria-label={t('settings')}>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">{t('settings')}</h2>
          {!editing && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}><Pencil className="h-3.5 w-3.5" aria-hidden="true" />{t('edit_profile')}</button>}
        </div>
        <PictureButtons profile={profile} />
        <label className="flex cursor-pointer items-center gap-2 text-xs sm:text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 accent-black"
            checked={profile.email_messages}
            onChange={(e) => updateProfile({ email_messages: e.target.checked }).then(() => toast(t('profile_saved'))).catch(() => toast(t('error_generic'), 'error'))}
          />
          {t('email_messages')}
        </label>
        <div className="space-y-2 rounded-lg border border-zinc-200 p-2">
          <p className="text-xs font-semibold text-zinc-700">{EMAIL_PREFS[lang].title}</p>
          {EMAIL_PREF_KEYS.map((k) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 text-xs sm:text-sm">
              <input
                type="checkbox"
                className="h-4 w-4 accent-black"
                checked={emailPref(profile.email_prefs, k)}
                onChange={(e) => updateProfile({ email_prefs: { ...(profile.email_prefs ?? {}), [k]: e.target.checked } }).then(() => toast(t('profile_saved'))).catch(() => toast(t('error_generic'), 'error'))}
              />
              {EMAIL_PREFS[lang][k]}
            </label>
          ))}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs sm:text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 accent-black"
            checked={profile.show_on_home}
            onChange={(e) => updateProfile({ show_on_home: e.target.checked }).then(() => toast(t('profile_saved'))).catch(() => toast(t('error_generic'), 'error'))}
          />
          {t('show_on_home')}
        </label>
        {editing && (
          <form onSubmit={save} className="space-y-3">
            <div>
              <label className="label" htmlFor="ps-name">{t('display_name')}</label>
              <input id="ps-name" className="input" value={displayName} maxLength={40} onChange={(e) => setDisplayName(e.target.value)} required />
            </div>
            <div>
              <label className="label" htmlFor="ps-bio">{t('bio')}</label>
              <textarea id="ps-bio" className="input" rows={3} value={bio} maxLength={280} onChange={(e) => setBio(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="ps-gen">{t('generation')}</label>
                <select id="ps-gen" className="input" value={generation ?? ''} onChange={(e) => setGeneration((e.target.value || null) as Profile['generation'])}>
                  <option value="">{t('prefer_not_say')}</option>
                  <option value="Gen Z">Gen Z</option>
                  <option value="Millennial">Millennial</option>
                  <option value="Other">{t('other')}</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="ps-dm">{t('dm_policy')}</label>
                <select id="ps-dm" className="input" value={dmPolicy} onChange={(e) => setDmPolicy(e.target.value as Profile['dm_policy'])}>
                  <option value="everyone">{t('dm_everyone')}</option>
                  <option value="followers">{t('dm_followers')}</option>
                  <option value="nobody">{t('dm_nobody')}</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-primary btn-sm" disabled={saving}>{saving && <Spinner />}{t('save')}</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>{t('cancel')}</button>
            </div>
          </form>
        )}
        <div className="flex flex-wrap items-center gap-4 border-t border-zinc-200 pt-4 text-xs">
          <button type="button" className="text-zinc-500 underline" onClick={() => openLegal('terms')}>{t('terms')}</button>
          <button type="button" className="text-zinc-500 underline" onClick={() => openLegal('privacy')}>{t('privacy')}</button>
        </div>

      </section>
  );
}
