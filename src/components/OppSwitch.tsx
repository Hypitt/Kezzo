import { useI18n } from '../state/I18n';
import { useRouter } from '../state/Router';

const WORDS = {
  en: 'Opportunities', fr: 'Opportunités', es: 'Oportunidades', pt: 'Oportunidades', hi: 'अवसर',
} as const;

/** Opportunities and Events & polls are two views of the same place: this switch sits at the top of both. */
export function OppSwitch({ active }: { active: 'opportunities' | 'community' }) {
  const { lang, t } = useI18n();
  const { go } = useRouter();
  const items: Array<['opportunities' | 'community', string]> = [['opportunities', WORDS[lang]], ['community', t('nav_community')]];
  return (
    <div className="mb-4 inline-flex rounded-full border border-zinc-300 bg-white p-0.5" role="tablist">
      {items.map(([k, label]) => (
        <button key={k} type="button" role="tab" aria-selected={active === k} onClick={() => active !== k && go(k)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${active === k ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-100'}`}>{label}</button>
      ))}
    </div>
  );
}
