import type { Lang } from './types';

/** Extra email choices in Settings. Messages have their own switch (email_messages). */
export const EMAIL_PREF_KEYS = ['requests', 'applications', 'reviews', 'followers'] as const;
export type EmailPrefKey = (typeof EMAIL_PREF_KEYS)[number];
const DEFAULT_ON: Record<EmailPrefKey, boolean> = { requests: true, applications: true, reviews: true, followers: false };
export const emailPref = (prefs: Record<string, boolean> | undefined, k: EmailPrefKey): boolean => (typeof prefs?.[k] === 'boolean' ? (prefs[k] as boolean) : DEFAULT_ON[k]);

export const EMAIL_PREFS: Record<Lang, { title: string } & Record<EmailPrefKey, string>> = {
  en: { title: 'Other emails', requests: 'Creator requests and quotes', applications: 'Applications to my missions', reviews: 'New reviews', followers: 'New followers' },
  fr: { title: 'Autres courriels', requests: 'Demandes et soumissions des créateurs', applications: 'Candidatures à mes missions', reviews: 'Nouveaux avis', followers: 'Nouveaux abonnés' },
  es: { title: 'Otros correos', requests: 'Solicitudes y presupuestos de creadores', applications: 'Candidaturas a mis misiones', reviews: 'Nuevas opiniones', followers: 'Nuevos seguidores' },
  pt: { title: 'Outros e-mails', requests: 'Pedidos e orçamentos de criadores', applications: 'Candidaturas às minhas missões', reviews: 'Novas avaliações', followers: 'Novos seguidores' },
  hi: { title: 'अन्य ईमेल', requests: 'क्रिएटर अनुरोध और कोटेशन', applications: 'मेरे मिशन पर आवेदन', reviews: 'नई समीक्षाएँ', followers: 'नए फ़ॉलोअर' },
};
