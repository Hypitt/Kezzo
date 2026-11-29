import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { creatorError, creatorWords, uploadPicture } from '../lib/creators';
import { notifyEvent } from '../lib/notifyEvent';
import { isSafe } from '../lib/moderation';
import { publicUrl } from '../lib/storage';
import { useAuth } from '../state/Auth';
import { useI18n } from '../state/I18n';
import { useToast } from '../state/Toast';

/** "Hire this creator": the client describes the project; the creator gets it in their creator space. */
export function HireDialog({ creatorId, serviceId, serviceTitle, onClose, onSent }: { creatorId: string; serviceId: string | null; serviceTitle?: string; onClose: () => void; onSent: () => void }) {
  const { lang } = useI18n();
  const { user } = useAuth();
  const { toast } = useToast();
  const w = creatorWords(lang);
  const [d, setD] = useState({ need: serviceTitle ?? '', description: '', deadline: '', location: '', budget: '', currency: '', count: '', extra: '' });
  const [files, setFiles] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const set = (k: keyof typeof d, v: string) => setD((x) => ({ ...x, [k]: v }));

  const addFile = async (f: File | undefined) => {
    if (!f || !user || files.length >= 5) return;
    setBusy(true);
    try { const p = await uploadPicture(f, user.id); setFiles((x) => [...x, p]); } catch { toast(w.err, 'error'); }
    setBusy(false);
  };
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (d.need.trim().length < 3 || d.description.trim().length < 10) return setMsg(lang === 'fr' ? 'Ajoutez un titre (3 lettres min.) et une description (10 lettres min.).' : 'Add a short title (3+ letters) and a description (10+ letters).');
    setMsg('');
    if (!isSafe(`${d.need} ${d.description} ${d.extra}`)) return toast(w.err, 'error');
    setBusy(true);
    const { data: newId, error } = await supabase.rpc('create_creator_request', {
      p_creator: creatorId, p_service: serviceId, p_need: d.need, p_description: d.description, p_deadline: d.deadline || null, p_location: d.location,
      p_budget: d.budget === '' ? null : Number(d.budget), p_currency: d.currency.trim().toUpperCase(), p_deliverables: d.count === '' ? null : Number(d.count), p_attachments: files, p_extra: d.extra,
    });
    setBusy(false);
    if (error) { setMsg(creatorError(lang, error.message)); return toast(creatorError(lang, error.message), 'error'); }
    if (typeof newId === 'string') notifyEvent('request', newId);
    toast(w.hireSent);
    onSent();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={w.hireT}>
      <form onSubmit={send} className="max-h-[92vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-t-2xl bg-white p-4 text-zinc-900 sm:rounded-2xl">
        <div className="flex items-start justify-between gap-2">
          <div><h2 className="text-base font-semibold">{w.hireT}</h2>{serviceTitle && <p className="text-xs text-zinc-500">{w.hireFor(serviceTitle)}</p>}</div>
          <button type="button" className="btn btn-ghost !px-2" aria-label={w.cancel} onClick={onClose}><X className="h-4 w-4" aria-hidden="true" /></button>
        </div>
        <input className="input w-full" placeholder={w.hireNeed} aria-label={w.hireNeed} value={d.need} maxLength={120} onChange={(e) => set('need', e.target.value)} />
        <textarea className="input w-full" rows={4} placeholder={w.hireDesc} aria-label={w.hireDesc} value={d.description} maxLength={2000} onChange={(e) => set('description', e.target.value)} />
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-xs text-zinc-600">{w.hireDate}<input className="input mt-1 w-full" type="date" value={d.deadline} onChange={(e) => set('deadline', e.target.value)} /></label>
          <label className="text-xs text-zinc-600">{w.hireLoc}<input className="input mt-1 w-full" value={d.location} maxLength={120} onChange={(e) => set('location', e.target.value)} /></label>
          <label className="text-xs text-zinc-600">{w.hireBudget}<input className="input mt-1 w-full" type="number" min={0} step="any" value={d.budget} onChange={(e) => set('budget', e.target.value)} /></label>
          <label className="text-xs text-zinc-600">{w.hireCurrency}<input className="input mt-1 w-full" value={d.currency} maxLength={8} placeholder="USD" onChange={(e) => set('currency', e.target.value)} /></label>
          <label className="text-xs text-zinc-600">{w.hireCount}<input className="input mt-1 w-full" type="number" min={1} max={1000} value={d.count} onChange={(e) => set('count', e.target.value)} /></label>
        </div>
        <textarea className="input w-full" rows={2} placeholder={w.hireExtra} aria-label={w.hireExtra} value={d.extra} maxLength={600} onChange={(e) => set('extra', e.target.value)} />
        <div className="space-y-2">
          <p className="text-xs text-zinc-600">{w.hireFiles}</p>
          <div className="flex flex-wrap gap-2">
            {files.map((p) => <span key={p} className="relative"><img loading="lazy" decoding="async" src={publicUrl('media-public', p)} alt="" className="h-16 w-16 rounded-lg object-cover" /><button type="button" className="absolute -right-1 -top-1 rounded-full bg-zinc-900 p-0.5 text-white" aria-label={w.remove} onClick={() => setFiles(files.filter((x) => x !== p))}><X className="h-3 w-3" aria-hidden="true" /></button></span>)}
            {files.length < 5 && <label className="btn btn-ghost btn-sm cursor-pointer">{w.addFile}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { void addFile(e.target.files?.[0]); e.target.value = ''; }} /></label>}
          </div>
        </div>
        <p className="text-xs text-zinc-600">{w.hireNote}</p>
        {msg && <p role="alert" className="rounded-lg bg-red-50 p-2 text-xs font-medium text-red-800">{msg}</p>}
        <div className="sticky bottom-0 -mx-4 -mb-4 border-t border-zinc-200 bg-white p-3"><button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? '…' : w.hireSend}</button></div>
      </form>
    </div>
  );
}
