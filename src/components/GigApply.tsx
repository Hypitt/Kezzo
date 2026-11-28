import { notifyEvent } from '../lib/notifyEvent';
import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { creatorError, creatorWords } from '../lib/creators';
import { gigWords } from '../lib/gigText';
import { isSafe } from '../lib/moderation';
import { formatPrice } from '../lib/market';
import { useI18n } from '../state/I18n';
import { useRouter } from '../state/Router';
import { useToast } from '../state/Toast';
import { Avatar } from './ui';

/** A creator applies to a brand mission. Needs a published creator profile (the brand can open it). */
export function ApplyDialog({ oppId, onClose, onDone }: { oppId: string; onClose: () => void; onDone: () => void }) {
  const { lang } = useI18n();
  const { go } = useRouter();
  const { toast } = useToast();
  const g = gigWords(lang);
  const cw = creatorWords(lang);
  const [msg, setMsg] = useState('');
  const [offer, setOffer] = useState('');
  const [cur, setCur] = useState('');
  const [busy, setBusy] = useState(false);
  const [needs, setNeeds] = useState(false);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (msg.trim().length < 10) return;
    if (!isSafe(msg)) return toast(cw.err, 'error');
    setBusy(true);
    const { error } = await supabase.rpc('apply_opportunity', { p_opp: oppId, p_message: msg, p_offer: offer === '' ? null : Number(offer), p_currency: cur.trim().toUpperCase() });
    setBusy(false);
    if (error) { if (error.message.includes('creator_profile_required')) return setNeeds(true); return toast(creatorError(lang, error.message), 'error'); }
    notifyEvent('application', oppId);
    toast(g.applied);
    onDone();
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={g.applyT}>
      <form onSubmit={send} className="w-full max-w-lg space-y-3 rounded-t-2xl bg-white p-4 text-zinc-900 sm:rounded-2xl">
        <div className="flex items-start justify-between"><h2 className="text-base font-semibold">{g.applyT}</h2><button type="button" className="btn btn-ghost !px-2" aria-label={cw.cancel} onClick={onClose}><X className="h-4 w-4" aria-hidden="true" /></button></div>
        {needs ? (
          <div className="space-y-2"><p className="text-sm">{g.needProfile}</p><button type="button" className="btn btn-primary w-full" onClick={() => { onClose(); go('creators', 'me'); }}>{g.makeProfile}</button></div>
        ) : (
          <>
            <textarea className="input w-full" rows={4} placeholder={g.applyMsg} aria-label={g.applyMsg} value={msg} maxLength={1000} onChange={(e) => setMsg(e.target.value)} required />
            <div className="grid grid-cols-2 gap-2">
              <input className="input" type="number" min={0} step="any" placeholder={g.applyOffer} aria-label={g.applyOffer} value={offer} onChange={(e) => setOffer(e.target.value)} />
              <input className="input" placeholder="USD" aria-label={g.currency} value={cur} maxLength={8} onChange={(e) => setCur(e.target.value)} />
            </div>
            <button className="btn btn-primary w-full" disabled={busy || msg.trim().length < 10}>{g.applySend}</button>
          </>
        )}
      </form>
    </div>
  );
}

interface App { id: string; creator_id: string; name: string; handle: string; avatar_url: string | null; message: string; offer: number | null; currency: string; status: string; avg_rating: number | null }

/** The brand's list of applications for one mission. */
export function ApplicationsList({ oppId, onCount }: { oppId: string; onCount?: (n: number) => void }) {
  const { lang } = useI18n();
  const { go } = useRouter();
  const { toast } = useToast();
  const g = gigWords(lang);
  const [rows, setRows] = useState<App[] | null>(null);
  const load = () => { void supabase.rpc('opportunity_applications_list', { p_opp: oppId }).then(({ data }) => { const l = Array.isArray(data) ? (data as App[]) : []; setRows(l); onCount?.(l.length); }); };
  useEffect(load, [oppId]); // eslint-disable-line react-hooks/exhaustive-deps
  const step = async (id: string, status: string) => {
    const { error } = await supabase.rpc('opportunity_application_step', { p_id: id, p_status: status });
    if (error) return toast(creatorWords(lang).err, 'error');
    load();
  };
  if (!rows) return null;
  return (
    <div className="space-y-2 rounded-lg border border-zinc-200 p-2">
      <h4 className="text-xs font-semibold">{g.appsT(rows.length)}</h4>
      {rows.length === 0 && <p className="text-xs text-zinc-500">{g.appsNone}</p>}
      {rows.map((a) => (
        <div key={a.id} className="space-y-1 border-t border-zinc-100 pt-2 text-xs first:border-0 first:pt-0">
          <div className="flex items-center gap-2"><Avatar p={{ display_name: a.name, avatar_url: a.avatar_url }} size={28} /><b className="truncate">{a.name}</b>{a.avg_rating !== null && <span className="text-amber-600">★ {a.avg_rating.toFixed(1)}</span>}<span className="ml-auto rounded-full bg-zinc-100 px-2 py-0.5">{g.statuses[a.status]}</span></div>
          <p className="whitespace-pre-line text-zinc-700">{a.message}</p>
          {a.offer !== null && <p className="font-medium">{g.offer}: {formatPrice(a.offer, a.currency, lang, '0', '')}</p>}
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('creators', a.creator_id)}>{g.viewProfile}</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('messages', a.creator_id)}>{g.message}</button>
            {a.status === 'new' && <button type="button" className="btn btn-ghost btn-sm" onClick={() => void step(a.id, 'shortlisted')}>{g.shortlist}</button>}
            {['new', 'shortlisted'].includes(a.status) && <button type="button" className="btn btn-primary btn-sm" onClick={() => void step(a.id, 'accepted')}>{g.accept}</button>}
            {['new', 'shortlisted'].includes(a.status) && <button type="button" className="btn btn-ghost btn-sm" onClick={() => void step(a.id, 'declined')}>{g.decline}</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
