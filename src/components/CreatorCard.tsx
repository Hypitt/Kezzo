import { Crown, MapPin, Star } from 'lucide-react';
import { creatorWords, type Card, type Category, catName, creatorAvatar } from '../lib/creators';
import { formatPrice } from '../lib/market';
import { publicUrl } from '../lib/storage';
import { useI18n } from '../state/I18n';
import { useRouter } from '../state/Router';
import { Avatar } from './ui';

const DOT: Record<string, string> = { available: 'bg-emerald-500', busy: 'bg-amber-500', unavailable: 'bg-zinc-400' };

/** One creator in the directory: cover, name, category, place, price, rating, availability. */
export function CreatorCard({ c, cats }: { c: Card; cats: Category[] }) {
  const { lang } = useI18n();
  const { go } = useRouter();
  const w = creatorWords(lang);
  const name = c.stage_name || c.display_name;
  const price = c.starting_price !== null && !c.price_contact ? `${w.startingAt} ${formatPrice(c.starting_price, c.currency, lang, '0', '')}` : w.contactPrice;
  return (
    <button type="button" onClick={() => go('creators', c.user_id)} className="card overflow-hidden p-0 text-left text-zinc-900 transition hover:shadow-md">
      {c.cover_path ? <img src={publicUrl('media-public', c.cover_path)} alt="" loading="lazy" className="h-28 w-full object-cover" /> : <div className="h-28 w-full bg-gradient-to-br from-accent/30 to-zinc-200" />}
      <div className="space-y-1.5 p-3">
        <div className="-mt-9 flex items-end gap-2">
          <span className="rounded-full border-2 border-white"><Avatar p={{ display_name: name, avatar_url: creatorAvatar(c) }} size={48} /></span>
          {c.featured && <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white"><Crown className="h-3 w-3" aria-hidden="true" />{w.featured}</span>}
        </div>
        <p className="truncate text-sm font-semibold">{name}</p>
        <p className="truncate text-xs text-zinc-600">{catName(cats, c.category, lang)}</p>
        {(c.city || c.country) && <p className="flex items-center gap-1 truncate text-xs text-zinc-500"><MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />{[c.city, c.country].filter(Boolean).join(', ')}</p>}
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium">{price}</span>
          {c.avg_rating !== null && <span className="inline-flex items-center gap-0.5 text-amber-600"><Star className="h-3 w-3 fill-current" aria-hidden="true" />{c.avg_rating.toFixed(1)} <span className="text-zinc-500">({c.review_count})</span></span>}
        </div>
        <p className="flex items-center gap-1.5 text-xs text-zinc-600"><span className={`h-2 w-2 rounded-full ${DOT[c.availability]}`} aria-hidden="true" />{w.avail[c.availability]} · {w.mode[c.work_mode]}</p>
      </div>
    </button>
  );
}
