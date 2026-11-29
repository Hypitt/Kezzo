import { notifyEvent } from '../lib/notifyEvent';
import { MAX_UPLOAD_MB } from '../lib/upload';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Camera, Eye, EyeOff, Mic, Video, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  AVAILABLE_FOR, LOOKING_FOR, SOCIALS, VIS_KEYS, catName, creatorError, creatorWords, csvTitle, csv, isVisible, uploadPicture, uploadMedia,
  type Category, type MyProfile, type PortfolioItem, type RequestRow, type Service,
} from '../lib/creators';
import { formatPrice } from '../lib/market';
import { gigWords } from '../lib/gigText';
import { BoostDialog, type BoostKind } from '../components/BoostDialog';
import { isSafe } from '../lib/moderation';
import { publicUrl, removePublic } from '../lib/storage';
import { useAuth } from '../state/Auth';
import { useI18n } from '../state/I18n';
import { useRouter } from '../state/Router';
import { useToast } from '../state/Toast';
import { Chip, Loading, PageHeader } from '../components/ui';

type Part = 'overview' | 'profile' | 'portfolio' | 'services' | 'requests' | 'reviews' | 'boost' | 'settings';
const BLANK: MyProfile = {
  user_id: '', stage_name: '', category: 'other_creative', subcats: [], bio: '', country: '', city: '', languages: [], skills: [], social: {}, experience: '', years_experience: null, starting_price: null, currency: '',
  price_contact: true, availability: 'available', work_mode: 'both', areas_served: [], looking_for: [], cover_path: null, photo_path: null, visibility: {}, published: false, hidden: false,
};
const toggle = (list: string[], k: string): string[] => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);

/** "My creator space": a short guided home, then one screen per job. Only what is useful right now is shown. */
export function CreatorDashboard({ start }: { start?: string }) {
  const { lang } = useI18n();
  const { user } = useAuth();
  const { go } = useRouter();
  const { toast } = useToast();
  const w = creatorWords(lang);
  const [part, setPart] = useState<Part | null>(null);
  const [pfKind, setPfKind] = useState<string>(start === 'video' || start === 'audio' ? start : 'photo');
  const [cats, setCats] = useState<Category[]>([]);
  const [me, setMe] = useState<MyProfile | null | undefined>(undefined);
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [svcs, setSvcs] = useState<Service[]>([]);
  const [reqs, setReqs] = useState<RequestRow[]>([]);
  const [nReviews, setNReviews] = useState(0);
  const [boostOn, setBoostOn] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const [k, p, i, s, r, ra, rb, st] = await Promise.all([
      supabase.from('creator_categories').select('key, parent, names, sort, enabled').eq('enabled', true).order('sort'),
      supabase.from('creator_profiles').select('*').eq('user_id', user.id).maybeSingle(),
      supabase.from('creator_portfolio').select('*').eq('owner_id', user.id).order('created_at', { ascending: false }),
      supabase.from('creator_services').select('*').eq('owner_id', user.id).order('created_at', { ascending: false }),
      supabase.rpc('creator_requests_mine'),
      supabase.rpc('creator_reviews_list', { p_user: user.id, p_role: 'customer' }),
      supabase.rpc('creator_reviews_list', { p_user: user.id, p_role: 'creator' }),
      supabase.from('marketplace_settings').select('key, value').in('key', ['featured_creator', 'promoted_service']),
    ]);
    setCats((k.data as Category[] | null) ?? []);
    const prof = (p.data as MyProfile | null) ?? null;
    setMe(prof);
    setItems((i.data as PortfolioItem[] | null) ?? []);
    setSvcs((s.data as Service[] | null) ?? []);
    const rl = Array.isArray(r.data) ? (r.data as RequestRow[]) : [];
    setReqs(rl);
    setNReviews((Array.isArray(ra.data) ? ra.data.length : 0) + (Array.isArray(rb.data) ? rb.data.length : 0));
    setBoostOn(((st.data ?? []) as Array<{ value: { enabled?: boolean } }>).some((x) => x.value?.enabled === true));
    setPart((cur) => cur ?? (prof ? (start ? 'portfolio' : 'overview') : 'profile'));
  }, [user, start]);
  useEffect(() => { void load(); }, [load]);

  const fail = (m: string) => toast(creatorError(lang, m), 'error');
  if (me === undefined || !part || !user) return <Loading />;
  const newCount = reqs.filter((r) => (r.role === 'creator' && r.status === 'new') || (r.role === 'customer' && r.status === 'quoted')).length;
  const parts: Array<[Part, string]> = me
    ? [['overview', w.tabOverview], ['profile', w.tabProfile], ['portfolio', w.tabPortfolio], ['services', w.tabServices], ...(reqs.length > 0 ? [['requests', w.tabRequests] as [Part, string]] : []), ...(nReviews > 0 ? [['reviews', w.tabReviews] as [Part, string]] : []), ...(boostOn ? [['boost', gigWords(lang).boostT] as [Part, string]] : []), ['settings', w.tabSettings]]
    : [['profile', w.tabProfile], ...(reqs.length > 0 ? [['requests', w.tabRequests] as [Part, string]] : [])];
  const shown: Part = parts.some(([k]) => k === part) ? part : parts[0][0];

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title={w.dash} action={me?.published ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('creators', user.id)}>{w.openProfile}</button> : undefined} />
      {parts.length > 1 && (
        <nav className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {parts.map(([k, l]) => <Chip key={k} active={shown === k} onClick={() => setPart(k)}>{l}{k === 'requests' && newCount > 0 && <span className="ml-1.5 rounded-full bg-red-600 px-1.5 text-[10px] font-semibold text-white">{newCount}</span>}</Chip>)}
        </nav>
      )}
      {shown === 'overview' && me && <Overview me={me} items={items} svcs={svcs} reqs={reqs} newCount={newCount} go={setPart} onKind={setPfKind} onChanged={() => void load()} fail={fail} />}
      {shown === 'profile' && <ProfileForm uid={user.id} me={me} cats={cats} onSaved={() => { void load(); if (!me) setPart('portfolio'); }} fail={fail} />}
      {shown === 'portfolio' && me && <PortfolioTab key={pfKind} startKind={pfKind} uid={user.id} items={items} onChanged={() => void load()} fail={fail} />}
      {shown === 'services' && me && <ServicesTab uid={user.id} svcs={svcs} cats={cats} onChanged={() => void load()} fail={fail} />}
      {shown === 'requests' && <RequestsTab reqs={reqs} onChanged={() => void load()} fail={fail} />}
      {shown === 'reviews' && <ReviewsTab uid={user.id} />}
      {shown === 'boost' && me && <BoostTab svcs={svcs} />}
      {shown === 'settings' && me && <SettingsTab me={me} onSaved={() => void load()} fail={fail} />}
    </div>
  );
}

function Overview({ me, items, svcs, reqs, newCount, go, onKind, onChanged, fail }: { me: MyProfile; items: PortfolioItem[]; svcs: Service[]; reqs: RequestRow[]; newCount: number; go: (p: Part) => void; onKind: (k: string) => void; onChanged: () => void; fail: (m: string) => void }) {
  const { lang } = useI18n();
  const { toast } = useToast();
  const w = creatorWords(lang);
  const done = reqs.filter((r) => r.role === 'creator' && r.status === 'completed' && r.agreed_amount);
  const totals = new Map<string, number>();
  for (const r of done) { const cur = (r.quote_currency || r.currency || '').toUpperCase(); totals.set(cur, (totals.get(cur) ?? 0) + Number(r.agreed_amount)); }
  const publish = async () => {
    const { error } = await supabase.from('creator_profiles').update({ published: true }).eq('user_id', me.user_id);
    if (error) return fail(error.message);
    toast(w.liveNow);
    onChanged();
  };
  const steps: Array<[boolean, string, Part]> = [[true, w.stepProfile, 'profile'], [items.length > 0, w.stepWork, 'portfolio'], [svcs.length > 0, `${w.stepService} (${w.optional})`, 'services']];
  return (
    <div className="space-y-3">
      {newCount > 0 && (
        <button type="button" onClick={() => go('requests')} className="flex w-full items-center justify-between gap-2 rounded-xl bg-red-50 p-3 text-left text-sm font-semibold text-red-800">
          <span>{w.waitingReq(newCount)}</span><span className="underline">{w.seeAll}</span>
        </button>
      )}
      {me.published ? (
        <p className="rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">✓ {w.liveNow}</p>
      ) : (
        <div className="card space-y-2 text-sm text-zinc-900"><p className="font-medium">{w.draft}</p><button type="button" className="btn btn-primary w-full" onClick={() => void publish()}>{w.goPublish}</button></div>
      )}
      <div className="card space-y-2 text-sm text-zinc-900">
        <h2 className="text-sm font-semibold">{w.addItem}</h2>
        <div className="grid grid-cols-3 gap-2">
          {([['photo', Camera, lang === 'fr' ? 'Photo' : 'Photo'], ['video', Video, lang === 'fr' ? 'Vidéo' : 'Video'], ['audio', Mic, 'Audio']] as const).map(([k, Icon, label]) => (
            <button key={k} type="button" className="flex flex-col items-center gap-1 rounded-xl border border-zinc-300 p-3 text-xs font-medium hover:bg-zinc-50" onClick={() => { onKind(k); go('portfolio'); }}>
              <Icon className="h-6 w-6 text-accent" aria-hidden="true" />{label}
            </button>
          ))}
        </div>
      </div>
      <div className="card space-y-1 text-sm text-zinc-900">
        {steps.map(([ok, label, p]) => (
          <button key={label} type="button" className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-zinc-50" onClick={() => go(p)}>
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${ok ? 'bg-emerald-600 text-white' : 'bg-zinc-200 text-zinc-600'}`}>{ok ? '✓' : '+'}</span>
            <span className="flex-1">{label}</span>
          </button>
        ))}
      </div>
      {done.length > 0 && (
        <div className="card text-sm text-zinc-900"><h2 className="text-sm font-semibold">{w.earnings}</h2><p className="mt-1 text-lg font-bold">{Array.from(totals.entries()).map(([c, v]) => formatPrice(v, c, lang, '0', '')).join(' · ')}</p></div>
      )}
    </div>
  );
}

function ProfileForm({ uid, me, cats, onSaved, fail }: { uid: string; me: MyProfile | null; cats: Category[]; onSaved: () => void; fail: (m: string) => void }) {
  const { lang } = useI18n();
  const { toast } = useToast();
  const w = creatorWords(lang);
  const start = me ?? { ...BLANK, user_id: uid };
  const [d, setD] = useState(start);
  const [langs, setLangs] = useState(start.languages.join(', '));
  const [skills, setSkills] = useState(start.skills.join(', '));
  const [areas, setAreas] = useState(start.areas_served.join(', '));
  const [busy, setBusy] = useState(false);
  const tops = cats.filter((c) => !c.parent);
  const subs = cats.filter((c) => c.parent === d.category);
  const set = <K extends keyof MyProfile>(k: K, v: MyProfile[K]) => setD((x) => ({ ...x, [k]: v }));

  const cover = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try { set('cover_path', await uploadPicture(f, uid)); } catch { toast(w.err, 'error'); }
    setBusy(false);
  };
  const photo = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try { set('photo_path', await uploadPicture(f, uid)); } catch { toast(w.err, 'error'); }
    setBusy(false);
  };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSafe(`${d.stage_name} ${d.bio} ${d.experience}`)) return toast(w.err, 'error');
    setBusy(true);
    const social = Object.fromEntries(Object.entries(d.social).map(([k, v]) => [k, String(v).trim()]).filter(([, v]) => v));
    const row = {
      user_id: uid, stage_name: d.stage_name.trim(), category: d.category, subcats: d.subcats.filter((s) => subs.some((x) => x.key === s)), bio: d.bio.trim(), country: d.country.trim(), city: d.city.trim(),
      languages: csvTitle(langs), skills: csv(skills, 15), social, experience: d.experience.trim(), years_experience: d.years_experience, starting_price: d.starting_price, currency: d.currency.trim().toUpperCase(),
      price_contact: d.price_contact, areas_served: csv(areas, 15), looking_for: d.looking_for, cover_path: d.cover_path, photo_path: d.photo_path ?? null,
    };
    const { user_id: _id, ...changes } = row;
    void _id;
    const { error } = me ? await supabase.from('creator_profiles').update(changes).eq('user_id', uid) : await supabase.from('creator_profiles').insert(row);
    if (!error && me?.cover_path && me.cover_path !== d.cover_path) await removePublic('media-public', [me.cover_path]);
    setBusy(false);
    if (error) return fail(error.message);
    toast(w.savedMsg);
    onSaved();
  };
  const label = 'block text-xs font-semibold text-zinc-700';
  return (
    <form className="card space-y-3 text-sm text-zinc-900" onSubmit={save}>
      {!me && <p className="rounded-lg bg-accent/10 p-3 text-sm">{w.createIntro}</p>}
      <label className={label}>{w.fStage}<input className="input mt-1 w-full" value={d.stage_name} maxLength={60} onChange={(e) => set('stage_name', e.target.value)} /></label>
      <label className={label}>{w.fCategory}<select className="input mt-1 w-full" value={d.category} onChange={(e) => setD((x) => ({ ...x, category: e.target.value, subcats: [] }))}>{tops.map((c) => <option key={c.key} value={c.key}>{catName(cats, c.key, lang)}</option>)}</select></label>
      {subs.length > 0 && <div><p className={label}>{w.fSubs}</p><div className="mt-1 flex flex-wrap gap-2">{subs.map((s) => <Chip key={s.key} active={d.subcats.includes(s.key)} onClick={() => set('subcats', toggle(d.subcats, s.key))}>{catName(cats, s.key, lang)}</Chip>)}</div></div>}
      <label className={label}>{w.fBio}<textarea className="input mt-1 w-full" rows={3} value={d.bio} maxLength={600} onChange={(e) => set('bio', e.target.value)} /></label>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className={label}>{w.fCountry}<input className="input mt-1 w-full" value={d.country} maxLength={60} onChange={(e) => set('country', e.target.value)} /></label>
        <label className={label}>{w.fCity}<input className="input mt-1 w-full" value={d.city} maxLength={80} onChange={(e) => set('city', e.target.value)} /></label>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className={label}>{w.fPrice}<input className="input mt-1 w-full" type="number" min={0} step="any" value={d.starting_price ?? ''} onChange={(e) => set('starting_price', e.target.value === '' ? null : Number(e.target.value))} /></label>
        <label className={label}>{w.hireCurrency}<input className="input mt-1 w-full" value={d.currency} maxLength={8} placeholder="USD" onChange={(e) => set('currency', e.target.value)} /></label>
      </div>
      <label className="flex items-center gap-2"><input type="checkbox" checked={d.price_contact} onChange={(e) => set('price_contact', e.target.checked)} />{w.fPriceContact}</label>
      <div className="flex items-center gap-3">
        {d.photo_path ? <img loading="lazy" decoding="async" src={publicUrl('media-public', d.photo_path)} alt="" className="h-16 w-16 rounded-full object-cover" /> : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-200 text-xs text-zinc-500">{lang === 'fr' ? 'Profil' : 'Photo'}</span>}
        <div className="space-y-1">
          <label className="btn btn-ghost btn-sm cursor-pointer">{lang === 'fr' ? 'Photo pour le marché créateurs' : 'Marketplace profile photo'}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { void photo(e.target.files?.[0]); e.target.value = ''; }} /></label>
          <p className="text-xs text-zinc-500">{lang === 'fr' ? 'Différente de votre photo du profil social. Sans photo ici, votre photo sociale est utilisée.' : 'Can differ from your social profile picture. Without one, your social picture is used.'}</p>
          {d.photo_path && <button type="button" className="btn btn-ghost btn-sm" onClick={() => set('photo_path', null)}>{w.remove}</button>}
        </div>
      </div>
      <details className="rounded-lg border border-zinc-200 p-3">
        <summary className="cursor-pointer text-sm font-semibold">{w.moreDetails}</summary>
        <div className="mt-3 space-y-3">
          <div className="flex items-center gap-3">
        {d.cover_path ? <img loading="lazy" decoding="async" src={publicUrl('media-public', d.cover_path)} alt="" className="h-16 w-28 rounded-lg object-cover" /> : <span className="h-16 w-28 rounded-lg bg-zinc-200" />}
        <label className="btn btn-ghost btn-sm cursor-pointer">{w.fCover}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { void cover(e.target.files?.[0]); e.target.value = ''; }} /></label>
        {d.cover_path && <button type="button" className="btn btn-ghost btn-sm" onClick={() => set('cover_path', null)}>{w.remove}</button>}
          </div>
      <label className={label}>{w.fLangs}<input className="input mt-1 w-full" value={langs} placeholder={w.fLangsHint} onChange={(e) => setLangs(e.target.value)} /></label>
      <label className={label}>{w.fSkills}<input className="input mt-1 w-full" value={skills} placeholder={w.fSkillsHint} onChange={(e) => setSkills(e.target.value)} /></label>
      <label className={label}>{w.fExperience}<textarea className="input mt-1 w-full" rows={4} value={d.experience} maxLength={1500} onChange={(e) => set('experience', e.target.value)} /></label>
        <label className={label}>{w.fYears}<input className="input mt-1 w-full" type="number" min={0} max={80} value={d.years_experience ?? ''} onChange={(e) => set('years_experience', e.target.value === '' ? null : Number(e.target.value))} /></label>
      <label className={label}>{w.fAreas}<input className="input mt-1 w-full" value={areas} placeholder={w.fAreasHint} onChange={(e) => setAreas(e.target.value)} /></label>
      <div><p className={label}>{w.fLooking}</p><div className="mt-1 flex flex-wrap gap-2">{LOOKING_FOR.map((k) => <Chip key={k} active={d.looking_for.includes(k)} onClick={() => set('looking_for', toggle(d.looking_for, k))}>{w.looking[k]}</Chip>)}</div></div>
      <div><p className={label}>{w.fSocial}</p><div className="mt-1 grid gap-2 sm:grid-cols-2">{SOCIALS.map((k) => <input key={k} className="input" type="url" placeholder={w.social[k]} aria-label={w.social[k]} value={d.social[k] ?? ''} maxLength={200} onChange={(e) => set('social', { ...d.social, [k]: e.target.value })} />)}</div></div>
        </div>
      </details>
      <button className="btn btn-primary w-full" disabled={busy}>{w.saveBtn}</button>
    </form>
  );
}

function SettingsTab({ me, onSaved, fail }: { me: MyProfile; onSaved: () => void; fail: (m: string) => void }) {
  const { lang } = useI18n();
  const { toast } = useToast();
  const w = creatorWords(lang);
  const patch = async (p: Partial<MyProfile>) => {
    const { error } = await supabase.from('creator_profiles').update(p).eq('user_id', me.user_id);
    if (error) return fail(error.message);
    toast(w.savedMsg);
    onSaved();
  };
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-900">
        <span className="flex items-center gap-2">{me.published ? <Eye className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <EyeOff className="h-4 w-4 text-zinc-500" aria-hidden="true" />}{me.published ? w.published : w.draft}</span>
        <button type="button" className={`btn btn-sm ${me.published ? 'btn-ghost' : 'btn-primary'}`} onClick={() => void patch({ published: !me.published })}>{me.published ? w.unpublish : w.publish}</button>
      </div>
      <div className="card grid gap-2 text-sm text-zinc-900 sm:grid-cols-2">
        <label className="text-xs font-semibold text-zinc-700">{w.fAvail}<select className="input mt-1 w-full" value={me.availability} onChange={(e) => void patch({ availability: e.target.value as MyProfile['availability'] })}>{Object.entries(w.avail).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="text-xs font-semibold text-zinc-700">{w.fMode}<select className="input mt-1 w-full" value={me.work_mode} onChange={(e) => void patch({ work_mode: e.target.value as MyProfile['work_mode'] })}>{Object.entries(w.mode).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
      </div>
      <div className="card space-y-2 text-sm text-zinc-900">
        <h2 className="text-sm font-semibold">{w.visT}</h2>
        <p className="text-xs text-zinc-500">{w.visHelp}</p>
        {VIS_KEYS.map((k) => <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={isVisible(me.visibility, k)} onChange={(e) => void patch({ visibility: { ...me.visibility, [k]: e.target.checked } })} />{w.vis[k]}</label>)}
      </div>
    </div>
  );
}

function PortfolioTab({ startKind, uid, items, onChanged, fail }: { uid: string; items: PortfolioItem[]; onChanged: () => void; fail: (m: string) => void; startKind: string }) {
  const { lang } = useI18n();
  const { toast } = useToast();
  const w = creatorWords(lang);
  const [posts, setPosts] = useState<Array<{ id: string; title: string; kind: string }>>([]);
  const [d, setD] = useState({ kind: startKind, title: '', description: '', link: '', post_id: '', brand: '', year: '', pub: true });
  const [path, setPath] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState<number | null>(null);
  useEffect(() => { void supabase.from('posts').select('id, title, kind').eq('author_id', uid).in('kind', ['video', 'audio']).order('created_at', { ascending: false }).limit(30).then(({ data }) => setPosts((data as typeof posts | null) ?? [])); }, [uid]);

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try { setPath(await uploadPicture(f, uid)); } catch { toast(w.err, 'error'); }
    setBusy(false);
  };
  const pickMedia = async (f: File | undefined) => {
    if (!f || (d.kind !== 'video' && d.kind !== 'audio')) return;
    setBusy(true); setPct(0);
    try { setPath(await uploadMedia(f, uid, d.kind, setPct)); } catch (err) { toast(err instanceof Error && err.message === 'too_big' ? (lang === 'fr' ? `Fichier trop lourd (max ${MAX_UPLOAD_MB} Mo).` : `File too large (max ${MAX_UPLOAD_MB} MB).`) : w.err, 'error'); }
    setBusy(false); setPct(null);
  };
  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSafe(`${d.title} ${d.description} ${d.brand}`)) return toast(w.err, 'error');
    setBusy(true);
    const { error } = await supabase.from('creator_portfolio').insert({
      owner_id: uid, kind: d.kind, title: d.title.trim(), description: d.description.trim(), media_path: d.kind === 'work' ? null : path, link: d.link.trim() || null,
      post_id: d.post_id || null, brand: d.brand.trim(), year: d.year ? Number(d.year) : null, public: d.pub,
    });
    setBusy(false);
    if (error) return fail(error.message);
    setD({ ...d, title: '', description: '', link: '', post_id: '', brand: '', year: '' });
    setPath(null);
    toast(w.savedMsg);
    onChanged();
  };
  const del = async (it: PortfolioItem) => {
    if (!window.confirm(w.delAsk)) return;
    const { error } = await supabase.from('creator_portfolio').delete().eq('id', it.id);
    if (error) return fail(error.message);
    if (it.media_path) await removePublic('media-public', [it.media_path]);
    onChanged();
  };
  const togglePublic = async (it: PortfolioItem) => { const { error } = await supabase.from('creator_portfolio').update({ public: !it.public }).eq('id', it.id); if (error) return fail(error.message); onChanged(); };
  const mediaKind = d.kind === 'video' || d.kind === 'audio';
  return (
    <div className="space-y-3">
      <form className="card space-y-2 text-sm text-zinc-900" onSubmit={add}>
        <h2 className="text-sm font-semibold">{w.addItem}</h2>
        <div className="flex flex-wrap gap-2">{(['photo', 'video', 'audio', 'work'] as const).map((k) => <Chip key={k} active={d.kind === k} onClick={() => { setD({ ...d, kind: k }); setPath(null); }}>{w.itemKind[k]}</Chip>)}</div>
        <input className="input w-full" placeholder={w.fTitle} aria-label={w.fTitle} value={d.title} maxLength={120} onChange={(e) => setD({ ...d, title: e.target.value })} />
        {d.kind === 'photo' && (
          <div className="flex items-center gap-2">
            {path && <img loading="lazy" decoding="async" src={publicUrl('media-public', path)} alt="" className="h-16 w-16 rounded-lg object-cover" />}
            <label className="btn btn-ghost btn-sm cursor-pointer">{w.upload}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} /></label>
          </div>
        )}
        {mediaKind && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <label className="btn btn-ghost btn-sm cursor-pointer">{d.kind === 'video' ? (lang === 'fr' ? 'Envoyer une vidéo' : 'Upload a video') : (lang === 'fr' ? 'Envoyer un audio' : 'Upload audio')}<input type="file" accept={`${d.kind}/*`} className="sr-only" disabled={busy} onChange={(e) => { void pickMedia(e.target.files?.[0]); e.target.value = ''; }} /></label>
              {pct !== null && <span className="text-xs text-zinc-600" role="status">{pct}%</span>}
              {path && pct === null && <span className="text-xs text-green-700">{lang === 'fr' ? 'Fichier prêt' : 'File ready'}</span>}
            </div>
            {posts.filter((p) => p.kind === d.kind).length > 0 && <select className="input w-full" aria-label={w.fFromPost} value={d.post_id} onChange={(e) => setD({ ...d, post_id: e.target.value })}><option value="">{w.fFromPost}</option>{posts.filter((p) => p.kind === d.kind).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select>}
            <input className="input w-full" type="url" placeholder={w.fLink} aria-label={w.fLink} value={d.link} maxLength={250} onChange={(e) => setD({ ...d, link: e.target.value })} />
            <p className="-mt-1 text-xs text-zinc-500">{w.fLinkHint}</p>
          </>
        )}
        {d.kind === 'work' && (
          <div className="grid gap-2 sm:grid-cols-2">
            <input className="input" placeholder={w.fBrand} aria-label={w.fBrand} value={d.brand} maxLength={80} onChange={(e) => setD({ ...d, brand: e.target.value })} />
            <input className="input" type="number" min={1950} max={2100} placeholder={w.fYear} aria-label={w.fYear} value={d.year} onChange={(e) => setD({ ...d, year: e.target.value })} />
            <input className="input sm:col-span-2" type="url" placeholder={w.fLink} aria-label={w.fLink} value={d.link} maxLength={250} onChange={(e) => setD({ ...d, link: e.target.value })} />
          </div>
        )}
        <textarea className="input w-full" rows={2} placeholder={w.fDesc} aria-label={w.fDesc} value={d.description} maxLength={600} onChange={(e) => setD({ ...d, description: e.target.value })} />
        <label className="flex items-center gap-2"><input type="checkbox" checked={d.pub} onChange={(e) => setD({ ...d, pub: e.target.checked })} />{w.fPublic}</label>
        <button className="btn btn-primary w-full" disabled={busy || (d.kind === 'photo' && !path) || (mediaKind && !path && !d.link.trim() && !d.post_id) || (d.kind === 'work' && d.title.trim().length < 2)}>{w.addBtn}</button>
      </form>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((it) => (
          <div key={it.id} className="card space-y-1 p-2 text-xs text-zinc-900">
            {it.media_path && it.kind === 'video' ? <video src={publicUrl('media-public', it.media_path)} preload="none" muted playsInline className="aspect-square w-full rounded-lg bg-black object-cover" /> : it.media_path && it.kind === 'audio' ? <div className="flex aspect-square items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">{w.itemKind.audio}</div> : it.media_path ? <img loading="lazy" decoding="async" src={publicUrl('media-public', it.media_path)} alt="" className="aspect-square w-full rounded-lg object-cover" /> : <div className="flex aspect-square items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">{w.itemKind[it.kind]}</div>}
            <p className="truncate font-medium">{it.title || w.itemKind[it.kind]}</p>
            <div className="flex flex-wrap gap-1">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => void togglePublic(it)}>{it.public ? <Eye className="h-3.5 w-3.5" aria-label={w.fPublic} /> : <EyeOff className="h-3.5 w-3.5" aria-label={w.fPublic} />}</button>
              <button type="button" className="btn btn-ghost btn-sm text-red-600" onClick={() => void del(it)}>{w.del}</button>
              {it.hidden && <span className="text-red-600">{w.inactive}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ServicesTab({ uid, svcs, cats, onChanged, fail }: { uid: string; svcs: Service[]; cats: Category[]; onChanged: () => void; fail: (m: string) => void }) {
  const { lang } = useI18n();
  const { toast } = useToast();
  const w = creatorWords(lang);
  const blank = { id: '', title: '', description: '', category: 'other_creative', price: '', currency: '', price_contact: false, duration: '', delivery: '', available_for: [] as string[], country: '', city: '', remote: false, requirements: '', video_link: '', active: true };
  const [d, setD] = useState(blank);
  const [photos, setPhotos] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const all = useMemo(() => cats, [cats]);

  const edit = (s: Service) => { setD({ id: s.id, title: s.title, description: s.description, category: s.category, price: s.price === null ? '' : String(s.price), currency: s.currency, price_contact: s.price_contact, duration: s.duration, delivery: s.delivery, available_for: s.available_for, country: s.country, city: s.city, remote: s.remote, requirements: s.requirements, video_link: s.video_link ?? '', active: s.active }); setPhotos(s.photos); setOpen(true); };
  const addPhoto = async (f: File | undefined) => {
    if (!f || photos.length >= 5) return;
    setBusy(true);
    try { setPhotos([...photos, await uploadPicture(f, uid)]); } catch { toast(w.err, 'error'); }
    setBusy(false);
  };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSafe(`${d.title} ${d.description} ${d.requirements}`)) return toast(w.err, 'error');
    setBusy(true);
    const row = { title: d.title.trim(), description: d.description.trim(), category: d.category, photos, video_link: d.video_link.trim() || null, price: d.price === '' ? null : Number(d.price), currency: d.currency.trim().toUpperCase(), price_contact: d.price_contact,
      duration: d.duration.trim(), delivery: d.delivery.trim(), available_for: d.available_for, country: d.country.trim(), city: d.city.trim(), remote: d.remote, requirements: d.requirements.trim(), active: d.active };
    const { error } = d.id ? await supabase.from('creator_services').update(row).eq('id', d.id) : await supabase.from('creator_services').insert({ ...row, owner_id: uid });
    setBusy(false);
    if (error) return fail(error.message);
    if (d.id) { const old = svcs.find((s) => s.id === d.id); if (old) await removePublic('media-public', old.photos.filter((p) => !photos.includes(p))); }
    setOpen(false); setD(blank); setPhotos([]);
    toast(w.savedMsg);
    onChanged();
  };
  const del = async (s: Service) => {
    if (!window.confirm(w.delAsk)) return;
    const { error } = await supabase.from('creator_services').delete().eq('id', s.id);
    if (error) return fail(error.message);
    await removePublic('media-public', s.photos);
    onChanged();
  };
  const label = 'block text-xs font-semibold text-zinc-700';
  return (
    <div className="space-y-3">
      {!open && <button type="button" className="btn btn-primary" onClick={() => { setD(blank); setPhotos([]); setOpen(true); }}>{w.newService}</button>}
      {open && (
        <form className="card space-y-2 text-sm text-zinc-900" onSubmit={save}>
          <input className="input w-full" placeholder={w.fTitle} aria-label={w.fTitle} value={d.title} maxLength={120} onChange={(e) => setD({ ...d, title: e.target.value })} required minLength={3} />
          <label className={label}>{w.fServiceCat}<select className="input mt-1 w-full" value={d.category} onChange={(e) => setD({ ...d, category: e.target.value })}>{all.map((c) => <option key={c.key} value={c.key}>{c.parent ? '— ' : ''}{catName(all, c.key, lang)}</option>)}</select></label>
          <textarea className="input w-full" rows={3} placeholder={w.fDesc} aria-label={w.fDesc} value={d.description} maxLength={2000} onChange={(e) => setD({ ...d, description: e.target.value })} />
          <div className="grid gap-2 sm:grid-cols-3">
            <input className="input" type="number" min={0} step="any" placeholder={w.fPrice} aria-label={w.fPrice} value={d.price} onChange={(e) => setD({ ...d, price: e.target.value })} />
            <input className="input" placeholder="USD" aria-label={w.hireCurrency} value={d.currency} maxLength={8} onChange={(e) => setD({ ...d, currency: e.target.value })} />
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={d.price_contact} onChange={(e) => setD({ ...d, price_contact: e.target.checked })} />{w.fPriceContactSvc}</label>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <input className="input" placeholder={w.fDuration} aria-label={w.fDuration} value={d.duration} maxLength={60} onChange={(e) => setD({ ...d, duration: e.target.value })} />
            <input className="input" placeholder={w.fDelivery} aria-label={w.fDelivery} value={d.delivery} maxLength={120} onChange={(e) => setD({ ...d, delivery: e.target.value })} />
            <input className="input" placeholder={w.fCountry} aria-label={w.fCountry} value={d.country} maxLength={60} onChange={(e) => setD({ ...d, country: e.target.value })} />
            <input className="input" placeholder={w.fCity} aria-label={w.fCity} value={d.city} maxLength={80} onChange={(e) => setD({ ...d, city: e.target.value })} />
          </div>
          <div><p className={label}>{w.fAvailFor}</p><div className="mt-1 flex flex-wrap gap-2">{AVAILABLE_FOR.map((k) => <Chip key={k} active={d.available_for.includes(k)} onClick={() => setD({ ...d, available_for: toggle(d.available_for, k) })}>{w.availFor[k]}</Chip>)}</div></div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={d.remote} onChange={(e) => setD({ ...d, remote: e.target.checked })} />{w.fRemote}</label>
          <textarea className="input w-full" rows={2} placeholder={w.fReq} aria-label={w.fReq} value={d.requirements} maxLength={600} onChange={(e) => setD({ ...d, requirements: e.target.value })} />
          <input className="input w-full" type="url" placeholder={w.fVideo} aria-label={w.fVideo} value={d.video_link} maxLength={250} onChange={(e) => setD({ ...d, video_link: e.target.value })} />
          <div><p className={label}>{w.fPhotos}</p><div className="mt-1 flex flex-wrap gap-2">
            {photos.map((p) => <span key={p} className="relative"><img loading="lazy" decoding="async" src={publicUrl('media-public', p)} alt="" className="h-16 w-16 rounded-lg object-cover" /><button type="button" className="absolute -right-1 -top-1 rounded-full bg-zinc-900 p-0.5 text-white" aria-label={w.remove} onClick={() => setPhotos(photos.filter((x) => x !== p))}><X className="h-3 w-3" aria-hidden="true" /></button></span>)}
            {photos.length < 5 && <label className="btn btn-ghost btn-sm cursor-pointer">{w.upload}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { void addPhoto(e.target.files?.[0]); e.target.value = ''; }} /></label>}
          </div></div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={d.active} onChange={(e) => setD({ ...d, active: e.target.checked })} />{w.fActive}</label>
          <div className="flex gap-2"><button className="btn btn-primary flex-1" disabled={busy}>{w.saveBtn}</button><button type="button" className="btn btn-ghost" onClick={() => { setOpen(false); setD(blank); setPhotos([]); }}>{w.cancel}</button></div>
        </form>
      )}
      {svcs.map((s) => (
        <div key={s.id} className="card flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-900">
          <div className="min-w-0"><p className="truncate font-semibold">{s.title}</p><p className="text-xs text-zinc-500">{s.price !== null && !s.price_contact ? `${w.startingAt} ${formatPrice(s.price, s.currency, lang, '0', '')}` : w.contactPrice}{!s.active ? ` · ${w.inactive}` : ''}{s.hidden ? ' · ⚠' : ''}</p></div>
          <div className="flex gap-1"><button type="button" className="btn btn-ghost btn-sm" onClick={() => edit(s)}>{w.edit}</button><button type="button" className="btn btn-ghost btn-sm text-red-600" onClick={() => void del(s)}>{w.del}</button></div>
        </div>
      ))}
    </div>
  );
}

function RequestsTab({ reqs, onChanged, fail }: { reqs: RequestRow[]; onChanged: () => void; fail: (m: string) => void }) {
  const { lang } = useI18n();
  const { go } = useRouter();
  const { toast } = useToast();
  const w = creatorWords(lang);
  const [side, setSide] = useState<'creator' | 'customer'>(reqs.some((r) => r.role === 'creator') || !reqs.some((r) => r.role === 'customer') ? 'creator' : 'customer');
  const [quoting, setQuoting] = useState<string | null>(null);
  const [q, setQ] = useState({ amount: '', currency: '', note: '' });
  const [rev, setRev] = useState<{ id: string; rating: number; body: string } | null>(null);

  const step = async (id: string, action: string, extra?: { amount?: number; currency?: string; note?: string }) => {
    const { error } = await supabase.rpc('creator_request_step', { p_id: id, p_action: action, p_amount: extra?.amount ?? null, p_currency: extra?.currency ?? '', p_note: extra?.note ?? '' });
    if (error) return fail(error.message);
    notifyEvent('request_update', id);
    setQuoting(null);
    toast(w.done);
    onChanged();
  };
  const review = async () => {
    if (!rev) return;
    const { error } = await supabase.rpc('review_creator_request', { p_id: rev.id, p_rating: rev.rating, p_body: rev.body });
    if (error) return fail(error.message);
    notifyEvent('review', rev.id);
    setRev(null);
    toast(w.reviewedYes);
    onChanged();
  };
  const list = reqs.filter((r) => r.role === side);
  const money = (n: number | null, c: string) => (n === null ? '' : formatPrice(n, (c || '').toUpperCase(), lang, '0', ''));
  return (
    <div className="space-y-3">
      <div className="flex gap-2"><Chip active={side === 'creator'} onClick={() => setSide('creator')}>{w.asCreator}</Chip><Chip active={side === 'customer'} onClick={() => setSide('customer')}>{w.asCustomer}</Chip></div>
      {list.length === 0 && <p className="text-sm text-zinc-500">{w.emptyReq}</p>}
      {list.map((r) => (
        <div key={r.id} className="card space-y-2 text-sm text-zinc-900">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0"><p className="truncate font-semibold">{r.need}</p><p className="text-xs text-zinc-500">{r.other_name} · {new Date(r.created_at).toLocaleDateString(lang)}{r.service_title ? ` · ${r.service_title}` : ''}</p></div>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium">{w.statuses[r.status]}</span>
          </div>
          <p className="whitespace-pre-line text-xs text-zinc-700">{r.description}</p>
          <p className="text-xs text-zinc-500">{[r.budget !== null ? `${w.theirBudget}: ${money(r.budget, r.currency)}` : '', r.deadline ? `${w.deadline}: ${r.deadline}` : '', r.location, r.deliverables ? `${w.deliverables}: ${r.deliverables}` : ''].filter(Boolean).join(' · ')}</p>
          {r.extra && <p className="text-xs text-zinc-600">{r.extra}</p>}
          {r.attachments.length > 0 && <div className="flex flex-wrap gap-2">{r.attachments.map((p) => <a key={p} href={publicUrl('media-public', p)} target="_blank" rel="noopener noreferrer"><img loading="lazy" decoding="async" src={publicUrl('media-public', p)} alt={w.attach} className="h-14 w-14 rounded-lg object-cover" /></a>)}</div>}
          {r.quote_amount !== null && <p className="rounded-lg bg-accent/10 p-2 text-xs"><b>{w.yourQuote}: {money(r.quote_amount, r.quote_currency)}</b>{r.quote_note ? ` · ${r.quote_note}` : ''}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('messages', r.other_id)}>{w.msg}</button>
            {r.role === 'creator' && r.status === 'new' && <button type="button" className="btn btn-primary btn-sm" onClick={() => void step(r.id, 'accept')}>{w.accept}</button>}
            {r.role === 'creator' && ['new', 'quoted'].includes(r.status) && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setQuoting(quoting === r.id ? null : r.id); setQ({ amount: r.budget === null ? '' : String(r.budget), currency: r.currency, note: '' }); }}>{w.quote}</button>}
            {r.role === 'creator' && ['new', 'quoted'].includes(r.status) && <button type="button" className="btn btn-ghost btn-sm" onClick={() => void step(r.id, 'decline')}>{w.decline}</button>}
            {r.role === 'creator' && r.status === 'accepted' && <button type="button" className="btn btn-primary btn-sm" onClick={() => void step(r.id, 'deliver')}>{w.deliver}</button>}
            {r.role === 'customer' && r.status === 'quoted' && <button type="button" className="btn btn-primary btn-sm" onClick={() => void step(r.id, 'accept_quote')}>{w.acceptQuote}</button>}
            {r.role === 'customer' && ['accepted', 'delivered'].includes(r.status) && <button type="button" className="btn btn-primary btn-sm" onClick={() => void step(r.id, 'complete')}>{w.complete}</button>}
            {((r.role === 'customer' && ['new', 'quoted', 'accepted'].includes(r.status)) || (r.role === 'creator' && r.status === 'accepted')) && <button type="button" className="btn btn-ghost btn-sm" onClick={() => void step(r.id, 'cancel')}>{w.cancelReq}</button>}
            {r.status === 'completed' && (r.reviewed ? <span className="text-xs text-zinc-500">{w.reviewedYes}</span> : <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRev({ id: r.id, rating: 5, body: '' })}>{w.leaveReview}</button>)}
          </div>
          {quoting === r.id && (
            <div className="grid gap-2 sm:grid-cols-3">
              <input className="input" type="number" min={0} step="any" placeholder={w.quoteAmount} aria-label={w.quoteAmount} value={q.amount} onChange={(e) => setQ({ ...q, amount: e.target.value })} />
              <input className="input" placeholder="USD" aria-label={w.hireCurrency} value={q.currency} maxLength={8} onChange={(e) => setQ({ ...q, currency: e.target.value })} />
              <button type="button" className="btn btn-primary" disabled={q.amount === ''} onClick={() => void step(r.id, 'quote', { amount: Number(q.amount), currency: q.currency.trim().toUpperCase(), note: q.note })}>{w.sendQuote}</button>
              <input className="input sm:col-span-3" placeholder={w.quoteNote} aria-label={w.quoteNote} value={q.note} maxLength={600} onChange={(e) => setQ({ ...q, note: e.target.value })} />
            </div>
          )}
          {rev?.id === r.id && (
            <div className="space-y-2 rounded-lg border border-zinc-200 p-2">
              <div className="flex gap-1" role="radiogroup">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={rev.rating === n} aria-label={`${n}`} className={`text-xl ${n <= rev.rating ? 'text-amber-500' : 'text-zinc-300'}`} onClick={() => setRev({ ...rev, rating: n })}>★</button>)}</div>
              <textarea className="input w-full" rows={2} placeholder={w.reviewPh} aria-label={w.reviewPh} value={rev.body} maxLength={600} onChange={(e) => setRev({ ...rev, body: e.target.value })} />
              <div className="flex gap-2"><button type="button" className="btn btn-primary btn-sm" onClick={() => void review()}>{w.sendReview}</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setRev(null)}>{w.cancel}</button></div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ReviewsTab({ uid }: { uid: string }) {
  const { lang } = useI18n();
  const w = creatorWords(lang);
  const [a, setA] = useState<Array<{ id: string; rating: number; body: string; reviewer_name: string }>>([]);
  const [b, setB] = useState<Array<{ id: string; rating: number; body: string; reviewer_name: string }>>([]);
  useEffect(() => {
    void supabase.rpc('creator_reviews_list', { p_user: uid, p_role: 'customer' }).then(({ data }) => setA(Array.isArray(data) ? data : []));
    void supabase.rpc('creator_reviews_list', { p_user: uid, p_role: 'creator' }).then(({ data }) => setB(Array.isArray(data) ? data : []));
  }, [uid]);
  const block = (title: string, rows: typeof a) => (
    <section className="space-y-2"><h2 className="text-sm font-semibold">{title}</h2>
      {rows.length === 0 ? <p className="text-sm text-zinc-500">{w.emptyReviews}</p> : rows.map((r) => <div key={r.id} className="card text-sm text-zinc-900"><p><span className="text-amber-600">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span> <span className="text-xs text-zinc-500">{r.reviewer_name}</span></p>{r.body && <p className="text-xs text-zinc-700">{r.body}</p>}</div>)}
    </section>
  );
  return <div className="space-y-4">{a.length > 0 && block(w.fromCustomers, a)}{b.length > 0 && block(w.forCustomers, b)}</div>;
}

interface BoostRow { id: string; kind: string; days: number; amount: number; currency: string; reference: string; status: string; created_at: string }

function BoostTab({ svcs }: { svcs: Service[] }) {
  const { lang } = useI18n();
  const g = gigWords(lang);
  const [cfg, setCfg] = useState<Record<string, { enabled?: boolean; amount?: number; currency?: string; days?: number }>>({});
  const [rows, setRows] = useState<BoostRow[]>([]);
  const [dlg, setDlg] = useState<{ kind: BoostKind; id: string | null } | null>(null);
  const load = useCallback(() => {
    void supabase.from('marketplace_settings').select('key, value').in('key', ['featured_creator', 'promoted_service']).then(({ data }) => setCfg(Object.fromEntries(((data ?? []) as Array<{ key: string; value: object }>).map((x) => [x.key, x.value]))));
    void supabase.from('creator_boosts').select('id, kind, days, amount, currency, reference, status, created_at').order('created_at', { ascending: false }).limit(20).then(({ data }) => setRows((data as BoostRow[] | null) ?? []));
  }, []);
  useEffect(() => { load(); }, [load]);
  const price = (k: string) => g.boostPrice(formatPrice(cfg[k]?.amount ?? 0, cfg[k]?.currency ?? '', lang, '0', ''), cfg[k]?.days ?? 7);
  const anyOn = cfg.featured_creator?.enabled || cfg.promoted_service?.enabled;
  return (
    <div className="space-y-3">
      <div className="card space-y-1 text-sm text-zinc-900"><h2 className="text-sm font-semibold">{g.boostT}</h2><p className="text-xs text-zinc-500">{g.boostSub}</p></div>
      {!anyOn && <p className="text-sm text-zinc-500">{g.boostNone}</p>}
      {cfg.featured_creator?.enabled && (
        <div className="card flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-900"><div><p className="font-semibold">{g.boostFeatured}</p><p className="text-xs text-zinc-500">{price('featured_creator')}</p></div><button type="button" className="btn btn-primary btn-sm" onClick={() => setDlg({ kind: 'featured_creator', id: null })}>{g.send}</button></div>
      )}
      {cfg.promoted_service?.enabled && svcs.length > 0 && (
        <div className="card space-y-2 text-sm text-zinc-900"><div><p className="font-semibold">{g.boostPromote}</p><p className="text-xs text-zinc-500">{price('promoted_service')}</p></div>
          {svcs.map((s) => <div key={s.id} className="flex items-center justify-between gap-2"><span className="truncate">{s.title}{s.promoted_until && Date.parse(s.promoted_until) > Date.now() ? ` · ${g.sponsored}` : ''}</span><button type="button" className="btn btn-ghost btn-sm" onClick={() => setDlg({ kind: 'promoted_service', id: s.id })}>{g.send}</button></div>)}
        </div>
      )}
      {rows.length > 0 && <div className="card space-y-1 text-xs text-zinc-900"><h3 className="text-sm font-semibold">{g.history}</h3>{rows.map((r) => <p key={r.id} className="flex justify-between gap-2"><span>{g.boostKinds[r.kind]} · {r.reference}</span><span>{g.boostStatuses[r.status]}</span></p>)}</div>}
      {dlg && <BoostDialog kind={dlg.kind} targetId={dlg.id} onClose={() => setDlg(null)} onDone={() => { setDlg(null); load(); }} />}
    </div>
  );
}
