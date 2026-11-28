import { useEffect, useState, type FormEvent } from 'react';

const enabledCache = new Map<string, boolean>();
/** True when the admin has switched this paid option on (checked once per kind). */
export function useBoostEnabled(kind: string): boolean {
  const [on, setOn] = useState(enabledCache.get(kind) ?? false);
  useEffect(() => {
    if (enabledCache.has(kind)) return;
    void supabase.from('marketplace_settings').select('value').eq('key', kind).maybeSingle().then(({ data }) => { const v = (data?.value as { enabled?: boolean } | undefined)?.enabled === true; enabledCache.set(kind, v); setOn(v); });
  }, [kind]);
  return on;
}

import { X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { creatorError, creatorWords } from '../lib/creators';
import { gigWords } from '../lib/gigText';
import { formatPrice } from '../lib/market';
import { SAFE, isSensitiveError } from '../lib/safeText';
import { useI18n } from '../state/I18n';
import { useToast } from '../state/Toast';
import { PayMethodCard, type PayDetails } from './PayMethodCard';

export type BoostKind = 'featured_creator' | 'promoted_service' | 'sponsored_opportunity';
interface Cfg { enabled?: boolean; amount?: number; currency?: string; days?: number }

/** Paid visibility: pick the country, pay Kezzo, enter the transaction code. An admin approves and the boost starts. */
export function BoostDialog({ kind, targetId, onClose, onDone }: { kind: BoostKind; targetId: string | null; onClose: () => void; onDone: () => void }) {
  const { lang } = useI18n();
  const { toast } = useToast();
  const g = gigWords(lang);
  const [cfg, setCfg] = useState<Cfg | null>(null);
  const [countries, setCountries] = useState<string[]>([]);
  const [country, setCountry] = useState('');
  const [accts, setAccts] = useState<Array<PayDetails & { id: string }>>([]);
  const [ref, setRef] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void supabase.from('marketplace_settings').select('value').eq('key', kind).maybeSingle().then(({ data }) => setCfg((data?.value as Cfg | undefined) ?? {}));
    void supabase.from('plan_prices').select('country').eq('active', true).then(({ data }) => setCountries(Array.from(new Set(((data ?? []) as Array<{ country: string }>).map((x) => x.country)))));
  }, [kind]);
  useEffect(() => {
    if (!country) { setAccts([]); return; }
    void supabase.rpc('kezzo_pay_methods', { p_country: country }).then(({ data }) => setAccts(Array.isArray(data) ? (data as Array<PayDetails & { id: string }>) : []));
  }, [country]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (ref.trim().length < 3) return;
    setBusy(true);
    const { data, error } = await supabase.rpc('submit_boost', { p_kind: kind, p_target: targetId, p_country: country, p_reference: ref.trim(), p_note: note.trim() });
    setBusy(false);
    if (error) return toast(isSensitiveError(error.message) ? SAFE[lang].sensitive : creatorError(lang, error.message), 'error');
    toast(data === 'ok' ? g.sent : data === 'pending' ? g.pending : creatorError(lang, String(data)), data === 'ok' ? 'info' : 'error');
    if (data === 'ok') onDone();
  };
  const open = cfg?.enabled === true;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={g.boostT}>
      <form onSubmit={send} className="max-h-[92vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-t-2xl bg-white p-4 text-zinc-900 sm:rounded-2xl">
        <div className="flex items-start justify-between"><div><h2 className="text-base font-semibold">{g.boostKinds[kind]}</h2>{open && <p className="text-sm font-bold">{g.boostPrice(formatPrice(cfg?.amount ?? 0, cfg?.currency ?? '', lang, '0', ''), cfg?.days ?? 7)}</p>}</div><button type="button" className="btn btn-ghost !px-2" aria-label={creatorWords(lang).cancel} onClick={onClose}><X className="h-4 w-4" aria-hidden="true" /></button></div>
        {cfg === null ? null : !open ? <p className="text-sm text-zinc-500">{g.boostNone}</p> : (
          <>
            <ol className="list-decimal space-y-1 pl-5 text-xs text-zinc-700">{g.boostHow.map((t) => <li key={t}>{t}</li>)}</ol>
            <select className="input w-full" aria-label={g.country} value={country} onChange={(e) => setCountry(e.target.value)}><option value="">{g.pickCountry}</option>{countries.map((c) => <option key={c} value={c}>{c}</option>)}</select>
            {country && (accts.length === 0 ? <p className="text-xs text-zinc-500">{g.noAccounts}</p> : accts.map((a) => <PayMethodCard key={a.id} m={a} />))}
            <p className="text-xs text-amber-800">{SAFE[lang].warn}</p>
            <input className="input w-full" placeholder={g.reference} aria-label={g.reference} value={ref} maxLength={80} onChange={(e) => setRef(e.target.value)} />
            <input className="input w-full" placeholder={g.note} aria-label={g.note} value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
            <button className="btn btn-primary w-full" disabled={busy || ref.trim().length < 3}>{g.send}</button>
          </>
        )}
      </form>
    </div>
  );
}
