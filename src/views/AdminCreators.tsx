import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useI18n } from '../state/I18n';
import { useRouter } from '../state/Router';
import { useToast } from '../state/Toast';
import { Chip, Loading } from '../components/ui';

const card = 'rounded-xl border border-zinc-300 bg-white p-3 text-zinc-900';
const W = {
  en: { tab: 'Creators', help: 'Manage the creators marketplace: profiles, categories, requests, commissions and future paid options. Reported creators also appear in the Reports tab.', creators: 'Creators', categories: 'Categories', requests: 'Requests & commissions', money: 'Monetization', boosts: 'Paid visibility', approve: 'Approve', reject: 'Reject', ref: 'Code', waiting: 'Waiting', approved: 'Approved', rejected: 'Rejected',
    search: 'Search by name or @handle', all: 'All', reported: 'Reported', hidden: 'Hidden', featured: 'Featured', none: 'Nothing here.', err: 'Something went wrong.', done: 'Saved.', hide: 'Hide', show: 'Show', feature: 'Feature 30 days', unfeature: 'Remove featured', open: 'Open', items: 'Content',
    services: 'Services', portfolio: 'Portfolio items', reviews: 'Reviews', promote: 'Promote 7 days', unpromote: 'Remove promotion', key: 'Key (letters, no spaces)', parent: 'Parent category (empty = main category)', nameEn: 'Name in English', nameFr: 'Name in French', add: 'Add', del: 'Delete', enable: 'On', disable: 'Off',
    reports: 'open reports', customer: 'Client', creator: 'Creator', status: 'Status', amount: 'Agreed', fee: 'Commission', total: 'Commission total (not collected yet)', settingsHelp: 'These settings are saved now and used when payments are added. Nothing is charged yet.', enabled: 'Enabled', pct: 'Percent', amountL: 'Amount', currency: 'Currency', days: 'Days', save: 'Save',
    labels: { commission: 'Commission on completed bookings (%)', creator_premium: 'Creator premium subscription', featured_creator: 'Featured creator listing', promoted_service: 'Promoted service', sponsored_opportunity: 'Sponsored opportunity', business_subscription: 'Business subscription', lead_fee: 'Application / lead fee' } as Record<string, string> },
  fr: { tab: 'Créateurs', help: 'Gérez la marketplace des créateurs : profils, catégories, demandes, commissions et options payantes à venir. Les créateurs signalés apparaissent aussi dans l’onglet Signalements.', creators: 'Créateurs', categories: 'Catégories', requests: 'Demandes et commissions', money: 'Monétisation', boosts: 'Visibilité payante', approve: 'Approuver', reject: 'Rejeter', ref: 'Code', waiting: 'En attente', approved: 'Approuvés', rejected: 'Rejetés',
    search: 'Rechercher par nom ou @pseudo', all: 'Tous', reported: 'Signalés', hidden: 'Masqués', featured: 'En vedette', none: 'Rien ici.', err: 'Une erreur est survenue.', done: 'Enregistré.', hide: 'Masquer', show: 'Afficher', feature: 'Mettre en vedette 30 jours', unfeature: 'Retirer la vedette', open: 'Ouvrir', items: 'Contenu',
    services: 'Services', portfolio: 'Éléments de portfolio', reviews: 'Avis', promote: 'Promouvoir 7 jours', unpromote: 'Retirer la promotion', key: 'Clé (lettres, sans espace)', parent: 'Catégorie parente (vide = catégorie principale)', nameEn: 'Nom en anglais', nameFr: 'Nom en français', add: 'Ajouter', del: 'Supprimer', enable: 'Activé', disable: 'Désactivé',
    reports: 'signalements ouverts', customer: 'Client', creator: 'Créateur', status: 'Statut', amount: 'Convenu', fee: 'Commission', total: 'Total des commissions (pas encore perçues)', settingsHelp: 'Ces réglages sont enregistrés maintenant et serviront quand les paiements seront ajoutés. Rien n’est facturé pour l’instant.', enabled: 'Activé', pct: 'Pourcentage', amountL: 'Montant', currency: 'Devise', days: 'Jours', save: 'Enregistrer',
    labels: { commission: 'Commission sur les réservations terminées (%)', creator_premium: 'Abonnement Premium créateur', featured_creator: 'Créateur en vedette', promoted_service: 'Service promu', sponsored_opportunity: 'Opportunité sponsorisée', business_subscription: 'Abonnement entreprise', lead_fee: 'Frais de candidature / contact' } as Record<string, string> },
};
interface Row { user_id: string; name: string; handle: string; category: string; country: string; published: boolean; hidden: boolean; featured: boolean; featured_until: string | null; services: number; portfolio: number; requests: number; open_reports: number }
interface Cat { key: string; parent: string | null; names: Record<string, string>; sort: number; enabled: boolean }
interface Req { id: string; customer: string; creator: string; need: string; status: string; agreed_amount: number | null; currency: string; fee_pct: number; fee_amount: number; payment_status: string; created_at: string }
interface Items { services: Array<{ id: string; title: string; hidden: boolean; promoted_until: string | null }>; portfolio: Array<{ id: string; title: string; kind: string; hidden: boolean }>; reviews: Array<{ id: string; rating: number; body: string; role: string; hidden: boolean }> }
interface Boost { id: string; user_name: string; handle: string; kind: string; target_title: string | null; days: number; amount: number; currency: string; country: string; reference: string; note: string; status: string; created_at: string }
interface Setting { key: string; value: Record<string, unknown> }

/** Admin → Creators: profiles, categories, requests/commissions and configurable monetization (nothing is charged yet). */
export function AdminCreators() {
  const { lang } = useI18n();
  const a = W[lang === 'fr' ? 'fr' : 'en'];
  const { go } = useRouter();
  const { toast } = useToast();
  const [part, setPart] = useState<'creators' | 'categories' | 'requests' | 'boosts' | 'money'>('creators');
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [cats, setCats] = useState<Cat[]>([]);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [settings, setSettings] = useState<Setting[]>([]);
  const [boosts, setBoosts] = useState<Boost[]>([]);
  const [bstatus, setBstatus] = useState('pending');
  const [open, setOpen] = useState<{ id: string; items: Items } | null>(null);
  const [nc, setNc] = useState({ key: '', parent: '', en: '', fr: '' });

  const load = useCallback(async () => {
    const [r, c, rq, s, bo] = await Promise.all([
      supabase.rpc('admin_creators', { p_q: q, p_filter: filter }),
      supabase.from('creator_categories').select('key, parent, names, sort, enabled').order('sort'),
      supabase.rpc('admin_creator_requests', { p_status: '' }),
      supabase.from('marketplace_settings').select('key, value').order('key'),
      supabase.rpc('admin_boosts', { p_status: bstatus }),
    ]);
    setBoosts(Array.isArray(bo.data) ? (bo.data as Boost[]) : []);
    setRows(Array.isArray(r.data) ? (r.data as Row[]) : []);
    setCats((c.data as Cat[] | null) ?? []);
    setReqs(Array.isArray(rq.data) ? (rq.data as Req[]) : []);
    setSettings((s.data as Setting[] | null) ?? []);
  }, [q, filter, bstatus]);
  useEffect(() => { const t = setTimeout(() => { void load(); }, 250); return () => clearTimeout(t); }, [load]);

  const run = async (p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    toast(error ? a.err : a.done, error ? 'error' : 'info');
    void load();
    if (open) void showItems(open.id);
  };
  const showItems = async (id: string) => {
    const { data } = await supabase.rpc('admin_creator_items', { p_user: id });
    if (data) setOpen({ id, items: data as Items });
  };
  const addCat = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[a-z0-9_]{2,40}$/.test(nc.key) || !nc.en.trim()) return toast(a.err, 'error');
    await run(supabase.from('creator_categories').insert({ key: nc.key, parent: nc.parent || null, names: { en: nc.en.trim(), ...(nc.fr.trim() ? { fr: nc.fr.trim() } : {}) }, sort: 500 }));
    setNc({ key: '', parent: nc.parent, en: '', fr: '' });
  };
  if (!rows) return <Loading />;
  const parts: Array<[typeof part, string]> = [['creators', a.creators], ['categories', a.categories], ['requests', a.requests], ['boosts', a.boosts], ['money', a.money]];
  const tops = cats.filter((c) => !c.parent);
  const feeTotals = new Map<string, number>();
  for (const r of reqs) if (r.status === 'completed' && r.fee_amount > 0) feeTotals.set(r.currency, (feeTotals.get(r.currency) ?? 0) + Number(r.fee_amount));

  return (
    <div className="space-y-4">
      <div className={card}><h2 className="text-base font-semibold">{a.tab}</h2><p className="mt-1 text-xs text-zinc-600">{a.help}</p></div>
      <div className="flex flex-wrap gap-2">{parts.map(([k, l]) => <Chip key={k} active={part === k} onClick={() => setPart(k)}>{l}</Chip>)}</div>

      {part === 'creators' && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <input className="input flex-1" placeholder={a.search} aria-label={a.search} value={q} onChange={(e) => setQ(e.target.value)} />
            {([['all', a.all], ['reported', a.reported], ['hidden', a.hidden], ['featured', a.featured]] as const).map(([k, l]) => <Chip key={k} active={filter === k} onClick={() => setFilter(k)}>{l}</Chip>)}
          </div>
          {rows.length === 0 && <p className="text-sm text-zinc-500">{a.none}</p>}
          {rows.map((r) => (
            <div key={r.user_id} className={`${card} space-y-2 text-sm`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0"><p className="truncate font-semibold">{r.name} <span className="text-xs font-normal text-zinc-500">@{r.handle} · {r.category} · {r.country}</span></p>
                  <p className="text-xs text-zinc-500">{r.published ? '●' : '○'} · {a.services} {r.services} · {a.portfolio} {r.portfolio} · {r.requests} · {r.open_reports > 0 ? <b className="text-red-600">{r.open_reports} {a.reports}</b> : `0 ${a.reports}`}{r.hidden ? ` · ${a.hidden}` : ''}{r.featured ? ` · ${a.featured}` : ''}</p></div>
                <div className="flex flex-wrap gap-1">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('creators', r.user_id)}>{a.open}</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => void showItems(r.user_id)}>{a.items}</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => void run(supabase.rpc('admin_creator_set', { p_user: r.user_id, p_hidden: !r.hidden, p_featured: r.featured, p_days: null }))}>{r.hidden ? a.show : a.hide}</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => void run(supabase.rpc('admin_creator_set', { p_user: r.user_id, p_hidden: r.hidden, p_featured: !r.featured, p_days: r.featured ? null : 30 }))}>{r.featured ? a.unfeature : a.feature}</button>
                </div>
              </div>
              {open?.id === r.user_id && (
                <div className="space-y-1 border-t border-zinc-200 pt-2 text-xs">
                  <p className="font-semibold">{a.services}</p>
                  {open.items.services.map((s) => <div key={s.id} className="flex items-center justify-between gap-2"><span className={s.hidden ? 'line-through' : ''}>{s.title}</span><span className="flex gap-1"><button type="button" className="btn btn-ghost btn-sm" onClick={() => void run(supabase.rpc('admin_item_set', { p_kind: 'service', p_id: s.id, p_hidden: !s.hidden, p_promoted_days: s.promoted_until ? null : 7 }))}>{s.promoted_until ? a.unpromote : a.promote}</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => void run(supabase.rpc('admin_item_set', { p_kind: 'service', p_id: s.id, p_hidden: !s.hidden, p_promoted_days: null }))}>{s.hidden ? a.show : a.hide}</button></span></div>)}
                  <p className="pt-1 font-semibold">{a.portfolio}</p>
                  {open.items.portfolio.map((s) => <div key={s.id} className="flex items-center justify-between gap-2"><span className={s.hidden ? 'line-through' : ''}>{s.kind} · {s.title}</span><button type="button" className="btn btn-ghost btn-sm" onClick={() => void run(supabase.rpc('admin_item_set', { p_kind: 'portfolio', p_id: s.id, p_hidden: !s.hidden, p_promoted_days: null }))}>{s.hidden ? a.show : a.hide}</button></div>)}
                  <p className="pt-1 font-semibold">{a.reviews}</p>
                  {open.items.reviews.map((s) => <div key={s.id} className="flex items-center justify-between gap-2"><span className={s.hidden ? 'line-through' : ''}>{'★'.repeat(s.rating)} {s.body.slice(0, 80)} ({s.role})</span><button type="button" className="btn btn-ghost btn-sm" onClick={() => void run(supabase.rpc('admin_item_set', { p_kind: 'review', p_id: s.id, p_hidden: !s.hidden, p_promoted_days: null }))}>{s.hidden ? a.show : a.hide}</button></div>)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {part === 'categories' && (
        <div className="space-y-2">
          <form className={`${card} grid gap-2 sm:grid-cols-2`} onSubmit={addCat}>
            <input className="input" placeholder={a.key} aria-label={a.key} value={nc.key} maxLength={40} onChange={(e) => setNc({ ...nc, key: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })} />
            <select className="input" aria-label={a.parent} value={nc.parent} onChange={(e) => setNc({ ...nc, parent: e.target.value })}><option value="">{a.parent}</option>{tops.map((c) => <option key={c.key} value={c.key}>{c.names.en ?? c.key}</option>)}</select>
            <input className="input" placeholder={a.nameEn} aria-label={a.nameEn} value={nc.en} maxLength={60} onChange={(e) => setNc({ ...nc, en: e.target.value })} />
            <input className="input" placeholder={a.nameFr} aria-label={a.nameFr} value={nc.fr} maxLength={60} onChange={(e) => setNc({ ...nc, fr: e.target.value })} />
            <button className="btn btn-primary sm:col-span-2">{a.add}</button>
          </form>
          {cats.map((c) => (
            <div key={c.key} className={`${card} flex items-center justify-between gap-2 text-sm ${c.parent ? 'ml-4' : ''}`}>
              <span className={c.enabled ? '' : 'text-zinc-400 line-through'}>{c.names.en ?? c.key}{c.names.fr ? ` / ${c.names.fr}` : ''} <span className="text-xs text-zinc-500">{c.key}{c.parent ? ` ← ${c.parent}` : ''}</span></span>
              <span className="flex gap-1">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => void run(supabase.from('creator_categories').update({ enabled: !c.enabled }).eq('key', c.key))}>{c.enabled ? a.enable : a.disable}</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { if (window.confirm(a.del + '?')) void run(supabase.from('creator_categories').delete().eq('key', c.key)); }}>{a.del}</button>
              </span>
            </div>
          ))}
        </div>
      )}

      {part === 'requests' && (
        <div className="space-y-2">
          <div className={`${card} text-sm`}><b>{a.total}:</b> {feeTotals.size === 0 ? '0' : Array.from(feeTotals.entries()).map(([c, v]) => `${v} ${c}`).join(' · ')}</div>
          {reqs.length === 0 && <p className="text-sm text-zinc-500">{a.none}</p>}
          {reqs.map((r) => (
            <div key={r.id} className={`${card} text-sm`}>
              <p className="font-semibold">{r.need}</p>
              <p className="text-xs text-zinc-500">{a.customer}: {r.customer} → {a.creator}: {r.creator} · {r.status} · {new Date(r.created_at).toLocaleDateString(lang)}</p>
              {r.status === 'completed' && <p className="text-xs">{a.amount}: {r.agreed_amount ?? 0} {r.currency} · {a.fee}: {r.fee_pct}% = {r.fee_amount} · {r.payment_status}</p>}
            </div>
          ))}
        </div>
      )}

      {part === 'boosts' && (
        <div className="space-y-2">
          <div className="flex gap-2">{([['pending', a.waiting], ['approved', a.approved], ['rejected', a.rejected]] as const).map(([k, l]) => <Chip key={k} active={bstatus === k} onClick={() => setBstatus(k)}>{l}</Chip>)}</div>
          {boosts.length === 0 && <p className="text-sm text-zinc-500">{a.none}</p>}
          {boosts.map((b) => (
            <div key={b.id} className={`${card} space-y-1 text-sm`}>
              <p className="font-semibold">{b.kind}{b.target_title ? ` · ${b.target_title}` : ''}</p>
              <p className="text-xs text-zinc-500">{b.user_name} @{b.handle} · {b.days}d · {b.amount} {b.currency} · {b.country} · {a.ref}: <b>{b.reference}</b>{b.note ? ` · ${b.note}` : ''}</p>
              {b.status === 'pending' && <div className="flex gap-2"><button type="button" className="btn btn-primary btn-sm" onClick={() => void run(supabase.rpc('admin_decide_boost', { p_id: b.id, p_approve: true, p_reason: '' }))}>{a.approve}</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => void run(supabase.rpc('admin_decide_boost', { p_id: b.id, p_approve: false, p_reason: '' }))}>{a.reject}</button></div>}
            </div>
          ))}
        </div>
      )}

      {part === 'money' && (
        <div className="space-y-2">
          <p className="text-xs text-zinc-600">{a.settingsHelp}</p>
          {settings.map((s) => <SettingRow key={s.key} s={s} label={a.labels[s.key] ?? s.key} a={a} onSave={(v) => void run(supabase.rpc('admin_market_setting', { p_key: s.key, p_value: v }))} />)}
        </div>
      )}
    </div>
  );
}

function SettingRow({ s, label, a, onSave }: { s: Setting; label: string; a: (typeof W)['en']; onSave: (v: Record<string, unknown>) => void }) {
  const [v, setV] = useState<Record<string, unknown>>(s.value);
  const isPct = s.key === 'commission';
  return (
    <div className={`${card} space-y-2 text-sm`}>
      <p className="font-semibold">{label}</p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(v.enabled)} onChange={(e) => setV({ ...v, enabled: e.target.checked })} />{a.enabled}</label>
        {isPct ? <input className="input w-24" type="number" min={0} max={100} step="0.1" aria-label={a.pct} value={String(v.pct ?? 0)} onChange={(e) => setV({ ...v, pct: Number(e.target.value) })} />
          : <>
            <input className="input w-28" type="number" min={0} step="any" aria-label={a.amountL} value={String(v.amount ?? 0)} onChange={(e) => setV({ ...v, amount: Number(e.target.value) })} />
            <input className="input w-20" aria-label={a.currency} value={String(v.currency ?? '')} maxLength={8} onChange={(e) => setV({ ...v, currency: e.target.value.toUpperCase() })} />
            {'days' in v && <input className="input w-20" type="number" min={1} aria-label={a.days} value={String(v.days ?? 1)} onChange={(e) => setV({ ...v, days: Number(e.target.value) })} />}
          </>}
        <button type="button" className="btn btn-primary btn-sm" onClick={() => onSave(v)}>{a.save}</button>
      </div>
    </div>
  );
}
