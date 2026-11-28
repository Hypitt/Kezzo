import { useAuth } from '../state/Auth';
import { useI18n } from '../state/I18n';
import { AccountFooter } from '../components/AccountFooter';
import { InstallButton } from '../components/InstallButton';
import { LanguageSwitch } from '../components/LanguageSwitch';
import { PageHeader } from '../components/ui';
import { OwnSettings } from './ProfileView';

/** One place for the account: profile details, privacy choices, language, install, sign out and delete. */
export function SettingsView() {
  const { profile } = useAuth();
  const { t } = useI18n();
  if (!profile) return null;
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader title={t('settings')} />
      <OwnSettings profile={profile} />
      <div className="card flex flex-wrap items-center gap-2 text-sm">
        <LanguageSwitch className="btn btn-sm border border-zinc-300 bg-white text-zinc-800" />
        <InstallButton compact className="btn btn-sm border border-zinc-300 bg-white text-zinc-800" />
      </div>
      <div className="border-t border-zinc-300 pt-2"><AccountFooter /></div>
    </div>
  );
}
