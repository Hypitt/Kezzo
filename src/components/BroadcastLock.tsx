import { Lock } from 'lucide-react';
import { BROADCAST, type BroadcastStatus } from '../lib/broadcast';
import { useI18n } from '../state/I18n';

/** Shown instead of the "start" button while the person has fewer followers than needed. */
export function BroadcastLock({ kind, status }: { kind: 'battle' | 'live'; status: BroadcastStatus }) {
  const { lang } = useI18n();
  const w = BROADCAST[lang];
  const pct = Math.min(100, Math.round((status.followers / Math.max(1, status.min)) * 100));
  return (
    <div className="card mb-4 flex items-start gap-3 text-sm">
      <Lock className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500" aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-2">
        <p className="font-semibold">{w.title(kind)}</p>
        <div className="h-2 overflow-hidden rounded-full bg-zinc-200" role="progressbar" aria-valuemin={0} aria-valuemax={status.min} aria-valuenow={status.followers}>
          <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs text-zinc-600">{w.text(status.followers, status.min)}</p>
      </div>
    </div>
  );
}
