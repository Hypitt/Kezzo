import { safeUrl } from '../lib/safeUrl';
import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Heart, MessageCircle, Music2, Play, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { catName, creatorWords, type Card, type Category, type PortfolioItem, type Service, creatorAvatar } from '../lib/creators';
import { formatPrice } from '../lib/market';
import { embedFor, gigWords } from '../lib/gigText';
import { publicUrl } from '../lib/storage';
import { useAuth } from '../state/Auth';
import { useI18n } from '../state/I18n';
import { useRouter } from '../state/Router';
import { useToast } from '../state/Toast';
import { HireDialog } from '../components/HireDialog';
import { ReportButton } from '../components/ReportButton';
import { Avatar, Empty, Loading } from '../components/ui';

interface Review { id: string; rating: number; body: string; reviewer_name: string; created_at: string }

/** A creator's public marketplace page: portfolio first, then services, experience and reviews, with the Hire button always in reach. */
export function CreatorPage({ id }: { id: string }) {
  const { lang } = useI18n();
  const { user, ensureAuth } = useAuth();
  const { go } = useRouter();
  const { toast } = useToast();
  const w = creatorWords(lang);
  const [card, setCard] = useState<Card | null | undefined>(undefined);
  const [cats, setCats] = useState<Category[]>([]);
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [svcs, setSvcs] = useState<Service[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [media, setMedia] = useState<Record<string, { kind: string; bucket: string | null; path: string | null }>>({});
  const [hire, setHire] = useState<{ serviceId: string | null; title?: string } | null>(null);

  const load = useCallback(async () => {
    const [c, k, p, s, r] = await Promise.all([
      supabase.from('creator_cards').select('*').eq('user_id', id).maybeSingle(),
      supabase.from('creator_categories').select('key, parent, names, sort, enabled').order('sort'),
      supabase.from('creator_portfolio').select('*').eq('owner_id', id).eq('public', true).eq('hidden', false).order('created_at', { ascending: false }),
      supabase.from('creator_services').select('*').eq('owner_id', id).eq('active', true).eq('hidden', false).order('created_at', { ascending: false }),
      supabase.rpc('creator_reviews_list', { p_user: id, p_role: 'customer' }),
    ]);
    setCard((c.data as Card | null) ?? null);
    setCats((k.data as Category[] | null) ?? []);
    const its = (p.data as PortfolioItem[] | null) ?? [];
    setItems(its);
    const ids = its.map((x) => x.post_id).filter((x): x is string => Boolean(x));
    if (ids.length > 0) {
      const { data: posts } = await supabase.from('posts').select('id, kind, media_bucket, media_path').in('id', ids);
      setMedia(Object.fromEntries(((posts ?? []) as Array<{ id: string; kind: string; media_bucket: string | null; media_path: string | null }>).map((x) => [x.id, { kind: x.kind, bucket: x.media_bucket, path: x.media_path }])));
    }
    const sv = ((s.data as Service[] | null) ?? []).sort((a, b) => Number(Boolean(b.promoted_until && Date.parse(b.promoted_until) > Date.now())) - Number(Boolean(a.promoted_until && Date.parse(a.promoted_until) > Date.now())));
    setSvcs(sv);
    setReviews(Array.isArray(r.data) ? (r.data as Review[]) : []);
  }, [id]);
  useEffect(() => { void load(); }, [load]);

  const toggleFav = async () => {
    if (!ensureAuth() || !user || !card) return;
    const q = card.is_fav ? supabase.from('creator_favorites').delete().eq('user_id', user.id).eq('creator_id', id) : supabase.from('creator_favorites').insert({ user_id: user.id, creator_id: id });
    const { error } = await q;
    if (error) return toast(w.err, 'error');
    setCard({ ...card, is_fav: !card.is_fav });
  };

  if (card === undefined) return <Loading />;
  if (card === null) return <Empty text={w.notFound}><button type="button" className="btn btn-primary mt-3" onClick={() => go('creators')}>{w.browse}</button></Empty>;
  const own = user?.id === id;
  const name = card.stage_name || card.display_name;
  const price = (s: { price: number | null; currency: string; price_contact: boolean }) => (s.price !== null && !s.price_contact ? `${w.startingAt} ${formatPrice(s.price, s.currency, lang, '0', '')}` : w.contactPrice);
  const openHire = (serviceId: string | null, title?: string) => { if (ensureAuth()) setHire({ serviceId, title }); };

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-24">
      <div className="card overflow-hidden p-0 text-zinc-900">
        {card.cover_path ? <img loading="lazy" decoding="async" src={publicUrl('media-public', card.cover_path)} alt="" className="h-40 w-full object-cover" /> : <div className="h-40 w-full bg-gradient-to-br from-accent/30 to-zinc-200" />}
        <div className="space-y-2 p-4">
          <div className="-mt-12 flex items-end justify-between gap-2">
            <span className="rounded-full border-4 border-white"><Avatar p={{ display_name: name, avatar_url: creatorAvatar(card) }} size={72} /></span>
            <div className="flex gap-2">
              {!own && <button type="button" className="btn btn-ghost btn-sm" onClick={() => void toggleFav()} aria-pressed={card.is_fav}><Heart className={`h-4 w-4 ${card.is_fav ? 'fill-current text-red-600' : ''}`} aria-hidden="true" />{card.is_fav ? w.unsave : w.save}</button>}
              {!own && <ReportButton targetType="creator" targetId={id} />}
            </div>
          </div>
          <h1 className="text-xl font-bold">{name}</h1>
          <p className="text-sm text-zinc-600">{catName(cats, card.category, lang)}{card.subcats.length > 0 ? ` · ${card.subcats.map((s) => catName(cats, s, lang)).join(', ')}` : ''}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600">
            {(card.city || card.country) && <span>{[card.city, card.country].filter(Boolean).join(', ')}</span>}
            <span>{w.avail[card.availability]} · {w.mode[card.work_mode]}</span>
            {card.avg_rating !== null && <span className="inline-flex items-center gap-0.5 text-amber-600"><Star className="h-3 w-3 fill-current" aria-hidden="true" />{w.ratingOf(card.avg_rating, card.review_count)}</span>}
            {card.years_experience !== null && <span>{w.yearsExp(card.years_experience)}</span>}
          </p>
          {card.bio && <p className="whitespace-pre-line text-sm">{card.bio}</p>}
          {card.looking_for.length > 0 && <div className="flex flex-wrap gap-1.5">{card.looking_for.map((k) => <span key={k} className="rounded-full bg-accent/10 px-2 py-0.5 text-xs">{w.looking[k] ?? k}</span>)}</div>}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {!own && <button type="button" className="btn btn-primary" onClick={() => openHire(null)}>{w.hire}</button>}
            {!own && <button type="button" className="btn btn-ghost" onClick={() => (ensureAuth() ? go('messages', id) : undefined)}><MessageCircle className="h-4 w-4" aria-hidden="true" />{w.message}</button>}
            {own && <button type="button" className="btn btn-primary" onClick={() => go('creators', 'me')}>{w.myDash}</button>}
            {own && <button type="button" className="btn btn-ghost" onClick={() => go('creators', 'me-photo')}>{w.addItem}</button>}
            <span className="ml-auto text-sm font-semibold">{card.starting_price !== null && !card.price_contact ? `${w.startingAt} ${formatPrice(card.starting_price, card.currency, lang, '0', '')}` : w.contactPrice}</span>
          </div>
        </div>
      </div>

      {items.length > 0 && <section className="space-y-2">
        <h2 className="text-sm font-semibold">{w.portfolio}</h2>
        {(
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {items.map((it) => {
              const href = it.link ?? null;
              if (it.kind === 'photo' && it.media_path) return (
                <a key={it.id} href={publicUrl('media-public', it.media_path)} target="_blank" rel="noopener noreferrer" className="group relative block overflow-hidden rounded-xl bg-zinc-100">
                  <img src={publicUrl('media-public', it.media_path)} alt={it.title} loading="lazy" className="aspect-square w-full object-cover transition group-hover:scale-105" />
                  {it.title && <span className="absolute inset-x-0 bottom-0 truncate bg-black/50 px-2 py-1 text-xs text-white">{it.title}</span>}
                </a>
              );
              if (it.kind === 'work') return (
                <div key={it.id} className="card col-span-2 space-y-0.5 text-sm text-zinc-900 sm:col-span-3">
                  <p className="font-semibold">{it.title}{it.year ? ` · ${it.year}` : ''}{it.brand ? ` · ${it.brand}` : ''}</p>
                  {it.description && <p className="text-xs text-zinc-600">{it.description}</p>}
                  {href && <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-xs text-accent"><ExternalLink className="h-3 w-3" aria-hidden="true" />{w.watch}</a>}
                </div>
              );
              if ((it.kind === 'video' || it.kind === 'audio') && it.media_path) return (
                <div key={it.id} className="card col-span-2 space-y-1 p-2 text-xs text-zinc-900 sm:col-span-3">
                  {it.title && <p className="font-medium">{it.title}</p>}
                  {it.kind === 'video' ? <video src={publicUrl('media-public', it.media_path)} controls playsInline preload="metadata" className="aspect-video w-full rounded-lg bg-black" /> : <audio src={publicUrl('media-public', it.media_path)} controls preload="none" className="w-full" />}
                  {it.description && <p className="text-zinc-600">{it.description}</p>}
                </div>
              );
              const emb = embedFor(it.link);
              const pm = it.post_id ? media[it.post_id] : undefined;
              if (emb) return (
                <div key={it.id} className="card col-span-2 space-y-1 p-2 text-xs text-zinc-900 sm:col-span-3">
                  {it.title && <p className="font-medium">{it.title}</p>}
                  <iframe src={emb.src} title={it.title || w.itemKind[it.kind]} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" className={`w-full rounded-lg ${emb.audio ? 'h-40' : 'aspect-video'}`} />
                </div>
              );
              if (pm && pm.bucket === 'media-public' && pm.path) return (
                <div key={it.id} className="card col-span-2 space-y-1 p-2 text-xs text-zinc-900 sm:col-span-3">
                  {it.title && <p className="font-medium">{it.title}</p>}
                  {pm.kind === 'video' ? <video src={publicUrl('media-public', pm.path)} controls playsInline preload="metadata" className="aspect-video w-full rounded-lg bg-black" /> : <audio src={publicUrl('media-public', pm.path)} controls preload="none" className="w-full" />}
                </div>
              );
              const Icon = it.kind === 'audio' ? Music2 : Play;
              return (
                <div key={it.id} className="card flex aspect-square flex-col items-center justify-center gap-2 p-3 text-center text-zinc-900">
                  <Icon className="h-8 w-8 text-accent" aria-hidden="true" />
                  <p className="line-clamp-2 text-xs font-medium">{it.title || w.itemKind[it.kind]}</p>
                  {it.post_id ? <button type="button" className="btn btn-primary btn-sm" onClick={() => go('post', it.post_id as string)}>{it.kind === 'audio' ? w.listen : w.watch}</button>
                    : href ? <a className="btn btn-primary btn-sm" href={href} target="_blank" rel="noopener noreferrer nofollow">{it.kind === 'audio' ? w.listen : w.watch}</a> : null}
                </div>
              );
            })}
          </div>
        )}
      </section>}

      {svcs.length > 0 && <section className="space-y-2">
        <h2 className="text-sm font-semibold">{w.services}</h2>
        {svcs.map((s) => (
          <div key={s.id} className={`card space-y-2 text-sm text-zinc-900 ${s.promoted_until && Date.parse(s.promoted_until) > Date.now() ? 'border-amber-400' : ''}`}>
            {s.promoted_until && Date.parse(s.promoted_until) > Date.now() && <span className="inline-block rounded bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white">{gigWords(lang).sponsored}</span>}
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0"><p className="font-semibold">{s.title}</p><p className="text-xs text-zinc-500">{catName(cats, s.category, lang)}{s.duration ? ` · ${s.duration}` : ''}{s.delivery ? ` · ${s.delivery}` : ''}</p></div>
              <p className="font-bold">{price(s)}</p>
            </div>
            {s.photos.length > 0 && <div className="flex gap-2 overflow-x-auto">{s.photos.map((p) => <img key={p} src={publicUrl('media-public', p)} alt="" loading="lazy" className="h-24 w-24 shrink-0 rounded-lg object-cover" />)}</div>}
            {s.description && <p className="whitespace-pre-line text-xs text-zinc-700">{s.description}</p>}
            <p className="text-xs text-zinc-500">{[(s.city || s.country) ? [s.city, s.country].filter(Boolean).join(', ') : '', s.remote ? w.mode.remote : '', s.available_for.map((k) => w.availFor[k] ?? k).join(', ')].filter(Boolean).join(' · ')}</p>
            {s.requirements && <p className="text-xs text-zinc-600">{w.fReq}: {s.requirements}</p>}
            {s.video_link && <a href={s.video_link} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-xs text-accent"><ExternalLink className="h-3 w-3" aria-hidden="true" />{w.watch}</a>}
            {!own && <button type="button" className="btn btn-primary btn-sm" onClick={() => openHire(s.id, s.title)}>{w.hire}</button>}
          </div>
        ))}
      </section>}

      {(card.experience || card.skills.length > 0 || card.languages.length > 0 || card.areas_served.length > 0 || Object.keys(card.social).length > 0) && (
        <section className="card space-y-2 text-sm text-zinc-900">
          {card.experience && <div><h2 className="text-sm font-semibold">{w.experience}</h2><p className="whitespace-pre-line text-xs text-zinc-700">{card.experience}</p></div>}
          {card.skills.length > 0 && <p className="text-xs"><b>{w.skills}:</b> {card.skills.join(', ')}</p>}
          {card.languages.length > 0 && <p className="text-xs"><b>{w.langs}:</b> {card.languages.join(', ')}</p>}
          {card.areas_served.length > 0 && <p className="text-xs"><b>{w.areas}:</b> {card.areas_served.join(', ')}</p>}
          {Object.keys(card.social).length > 0 && <p className="flex flex-wrap gap-3 text-xs">{Object.entries(card.social).map(([k, v]) => <a key={k} href={safeUrl(v)} target="_blank" rel="noopener noreferrer nofollow" className="text-accent">{w.social[k] ?? k}</a>)}</p>}
        </section>
      )}

      {reviews.length > 0 && <section className="space-y-2">
        <h2 className="text-sm font-semibold">{w.reviews}</h2>
        {reviews.map((r) => (
          <div key={r.id} className="card space-y-1 text-sm text-zinc-900">
            <p className="flex items-center gap-2"><span className="text-amber-600">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span><span className="text-xs text-zinc-500">{r.reviewer_name} · {new Date(r.created_at).toLocaleDateString(lang)}</span></p>
            {r.body && <p className="text-xs text-zinc-700">{r.body}</p>}
          </div>
        ))}
      </section>}

      {!own && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200 bg-white/95 p-3 backdrop-blur sm:hidden">
          <button type="button" className="btn btn-primary w-full" onClick={() => openHire(null)}>{w.hire}</button>
        </div>
      )}
      {hire && <HireDialog creatorId={id} serviceId={hire.serviceId} serviceTitle={hire.title} onClose={() => setHire(null)} onSent={() => { setHire(null); go('creators', 'me'); }} />}
    </div>
  );
}
