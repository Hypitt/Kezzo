import { useCallback, useEffect, useMemo, useState } from 'react';
import { Heart, Palette, SlidersHorizontal } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { creatorWords, catName, csvTitle, type Card, type Category } from '../lib/creators';
import { useAuth } from '../state/Auth';
import { useI18n } from '../state/I18n';
import { useRouter } from '../state/Router';
import { CreatorCard } from '../components/CreatorCard';
import { CreatorPage } from './CreatorPage';
import { CreatorDashboard } from './CreatorDashboard';
import { Empty, Loading, PageHeader } from '../components/ui';

const PAGE = 24;

/** Creators & artists directory. #/creators = directory, #/creators/me = my creator space, #/creators/<id> = a creator's page. */
export function CreatorsView({ id }: { id?: string }) {
  if (id === 'me' || id === 'me-photo' || id === 'me-video' || id === 'me-audio') return <CreatorDashboard start={id === 'me' ? undefined : id.slice(3)} />;
  if (id) return <CreatorPage id={id} />;
  return <Directory />;
}

function Directory() {
  const { lang } = useI18n();
  const { user } = useAuth();
  const { go } = useRouter();
  const w = creatorWords(lang);
  const [cats, setCats] = useState<Category[]>([]);
  const [rows, setRows] = useState<Card[] | null>(null);
  const [more, setMore] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [f, setF] = useState({ cat: '', sub: '', country: '', language: '', min: '', max: '', avail: false, mode: '', rating: '', years: '', looking: '' });

  useEffect(() => { void supabase.from('creator_categories').select('key, parent, names, sort, enabled').eq('enabled', true).order('sort').then(({ data }) => setCats((data as Category[] | null) ?? [])); }, []);

  const run = useCallback(async (from: number) => {
    let query = supabase.from('creator_cards').select('*');
    if (f.cat) query = query.eq('category', f.cat);
    if (f.sub) query = query.contains('subcats', [f.sub]);
    if (f.country.trim()) query = query.ilike('country', `%${f.country.trim().replace(/[%_]/g, '')}%`);
    if (f.language.trim()) query = query.contains('languages', csvTitle(f.language, 1));
    if (f.min) query = query.gte('starting_price', Number(f.min));
    if (f.max) query = query.lte('starting_price', Number(f.max));
    if (f.avail) query = query.eq('availability', 'available');
    if (f.mode) query = query.in('work_mode', [f.mode, 'both']);
    if (f.rating) query = query.gte('avg_rating', Number(f.rating));
    if (f.years) query = query.gte('years_experience', Number(f.years));
    if (f.looking) query = query.contains('looking_for', [f.looking]);
    if (saved) query = query.eq('is_fav', true);
    const term = q.trim().replace(/[%,()]/g, ' ');
    if (term) query = query.or(`stage_name.ilike.%${term}%,display_name.ilike.%${term}%,bio.ilike.%${term}%,handle.ilike.%${term}%`);
    const { data } = await query.order('featured', { ascending: false }).order('avg_rating', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }).range(from, from + PAGE - 1);
    const list = (data as Card[] | null) ?? [];
    setMore(list.length === PAGE);
    setRows((prev) => (from === 0 ? list : [...(prev ?? []), ...list]));
  }, [f, q, saved]);
  useEffect(() => { const t = setTimeout(() => { void run(0); }, 250); return () => clearTimeout(t); }, [run]);

  const noFilters = !saved && !q.trim() && !Object.values(f).some(Boolean);
  const activeCount = Object.entries(f).filter(([k, v]) => k !== 'cat' && Boolean(v)).length;
  const tops = useMemo(() => cats.filter((c) => !c.parent), [cats]);
  const subs = useMemo(() => cats.filter((c) => c.parent === f.cat), [cats, f.cat]);
  const set = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v, ...(k === 'cat' ? { sub: '' } : {}) }));

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <PageHeader title={w.title} sub={w.sub} action={user ? <button type="button" className="btn btn-primary btn-sm" onClick={() => go('creators', 'me')}><Palette className="h-4 w-4" aria-hidden="true" />{w.myDash}</button> : undefined} />
      <div className="grid gap-2 sm:grid-cols-[1fr_16rem_auto_auto]">
        <input className="input" placeholder={w.search} aria-label={w.search} value={q} maxLength={60} onChange={(e) => setQ(e.target.value)} />
        <select className="input" aria-label={w.allCats} value={f.cat} onChange={(e) => set('cat', e.target.value)}>
          <option value="">{w.allCats}</option>
          {tops.map((c) => <option key={c.key} value={c.key}>{catName(cats, c.key, lang)}</option>)}
        </select>
        <div className="flex gap-2">
          <button type="button" className={`btn flex-1 ${open ? 'btn-primary' : 'btn-ghost'}`} aria-expanded={open} onClick={() => setOpen(!open)}>
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />{w.filters}
            {activeCount > 0 && <span className="ml-1 rounded-full bg-accent px-1.5 text-[10px] font-semibold text-white">{activeCount}</span>}
          </button>
          <button type="button" className={`btn flex-1 ${saved ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={saved} onClick={() => setSaved(!saved)}>
            <Heart className="h-4 w-4" aria-hidden="true" />{w.saved}
          </button>
        </div>
      </div>
      {open && (
        <div className="card grid gap-2 text-sm text-zinc-900 sm:grid-cols-3">
          <select className="input" aria-label={w.anySub} value={f.sub} disabled={subs.length === 0} onChange={(e) => set('sub', e.target.value)}><option value="">{w.anySub}</option>{subs.map((s) => <option key={s.key} value={s.key}>{catName(cats, s.key, lang)}</option>)}</select>
          <input className="input" placeholder={w.anyCountry} aria-label={w.anyCountry} value={f.country} maxLength={60} onChange={(e) => set('country', e.target.value)} />
          <input className="input" placeholder={w.anyLang} aria-label={w.anyLang} value={f.language} maxLength={30} onChange={(e) => set('language', e.target.value)} />
          <input className="input" type="number" min={0} placeholder={w.minPrice} aria-label={w.minPrice} value={f.min} onChange={(e) => set('min', e.target.value)} />
          <input className="input" type="number" min={0} placeholder={w.maxPrice} aria-label={w.maxPrice} value={f.max} onChange={(e) => set('max', e.target.value)} />
          <select className="input" aria-label={w.anyMode} value={f.mode} onChange={(e) => set('mode', e.target.value)}><option value="">{w.anyMode}</option><option value="remote">{w.mode.remote}</option><option value="in_person">{w.mode.in_person}</option></select>
          <select className="input" aria-label={w.minRating} value={f.rating} onChange={(e) => set('rating', e.target.value)}><option value="">{w.minRating}</option>{[3, 4, 4.5].map((n) => <option key={n} value={n}>{n}+ ★</option>)}</select>
          <select className="input" aria-label={w.minYears} value={f.years} onChange={(e) => set('years', e.target.value)}><option value="">{w.minYears}</option>{[1, 3, 5, 10].map((n) => <option key={n} value={n}>{n}+</option>)}</select>
          <select className="input" aria-label={w.anyLooking} value={f.looking} onChange={(e) => set('looking', e.target.value)}><option value="">{w.anyLooking}</option>{Object.entries(w.looking).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.avail} onChange={(e) => set('avail', e.target.checked)} />{w.availOnly}</label>
        </div>
      )}
      {rows === null ? <Loading /> : rows.length === 0 ? (noFilters ? <Empty text={w.beFirst}><button type="button" className="btn btn-primary mt-3" onClick={() => go('creators', 'me')}>{w.become}</button></Empty> : <Empty text={w.none} />) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rows.map((c) => <CreatorCard key={c.user_id} c={c} cats={cats} />)}</div>
          {more && <div className="text-center"><button type="button" className="btn btn-ghost" onClick={() => void run(rows.length)}>{w.more}</button></div>}
        </>
      )}
    </div>
  );
}
