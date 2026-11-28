import type { Lang } from './types';

/** Words for creative gigs (brand missions on the Opportunities page) and paid visibility. English and French; other languages show English. */
export interface GigWords {
  budget: string; currency: string; creatorType: string; anyCreator: string; budgetShown: (b: string) => string; sponsored: string;
  apply: string; applyT: string; applyMsg: string; applyOffer: string; applySend: string; applied: string; withdraw: string; needProfile: string; makeProfile: string; yourApp: string;
  appsT: (n: number) => string; appsNone: string; statuses: Record<string, string>; shortlist: string; accept: string; decline: string; viewProfile: string; message: string; offer: string;
  boostT: string; boostSub: string; boostFeatured: string; boostPromote: string; boostSponsor: string; boostNone: string; boostPrice: (amount: string, days: number) => string; boostHow: string[];
  country: string; pickCountry: string; reference: string; note: string; send: string; sent: string; pending: string; history: string; noAccounts: string; boostKinds: Record<string, string>; boostStatuses: Record<string, string>;
  chooseService: string; chooseGig: string; none: string;
}
const EN: GigWords = {
  budget: 'Budget', currency: 'Currency', creatorType: 'Type of creator wanted', anyCreator: 'Any creator', budgetShown: (b) => `Budget: ${b}`, sponsored: 'Sponsored',
  apply: 'Apply as a creator', applyT: 'Apply to this mission', applyMsg: 'Why are you a good fit? (what you can deliver)', applyOffer: 'Your price (optional)', applySend: 'Send application', applied: 'Application sent.', withdraw: 'Withdraw', needProfile: 'Create and publish your creator profile to apply.', makeProfile: 'Create my creator profile', yourApp: 'Your application',
  appsT: (n) => `Applications (${n})`, appsNone: 'No applications yet.', statuses: { new: 'New', shortlisted: 'Shortlisted', accepted: 'Accepted', declined: 'Declined', withdrawn: 'Withdrawn' }, shortlist: 'Shortlist', accept: 'Accept', decline: 'Decline', viewProfile: 'View profile', message: 'Message', offer: 'Offer',
  boostT: 'Get more visibility', boostSub: 'Paid options are paid to Kezzo outside the app. An admin checks your payment and turns the option on.', boostFeatured: 'Feature my creator profile', boostPromote: 'Promote a service', boostSponsor: 'Sponsor a gig', boostNone: 'Paid visibility is not open yet.', boostPrice: (a, d) => `${a} for ${d} days`,
  boostHow: ['Choose the option below.', 'Pay Kezzo with one of the accounts shown, and keep the transaction code.', 'Enter the code and send. An admin approves it.'],
  country: 'Country', pickCountry: 'Choose your country', reference: 'Transaction code', note: 'Note (optional)', send: 'Send', sent: 'Sent. An admin will check your payment.', pending: 'You already have this request waiting.', history: 'Your requests', noAccounts: 'No payment account is set for this country yet.',
  boostKinds: { featured_creator: 'Featured profile', promoted_service: 'Promoted service', sponsored_opportunity: 'Sponsored gig' }, boostStatuses: { pending: 'Waiting', approved: 'Approved', rejected: 'Rejected' }, chooseService: 'Choose a service', chooseGig: 'Choose a gig', none: 'Nothing available.',
};
const FR: GigWords = {
  budget: 'Budget', currency: 'Devise', creatorType: 'Type de créateur recherché', anyCreator: 'Tout créateur', budgetShown: (b) => `Budget : ${b}`, sponsored: 'Sponsorisé',
  apply: 'Postuler en tant que créateur', applyT: 'Postuler à cette mission', applyMsg: 'Pourquoi êtes-vous la bonne personne ? (ce que vous pouvez livrer)', applyOffer: 'Votre prix (facultatif)', applySend: 'Envoyer ma candidature', applied: 'Candidature envoyée.', withdraw: 'Retirer', needProfile: 'Créez et publiez votre profil de créateur pour postuler.', makeProfile: 'Créer mon profil de créateur', yourApp: 'Votre candidature',
  appsT: (n) => `Candidatures (${n})`, appsNone: 'Aucune candidature pour l’instant.', statuses: { new: 'Nouvelle', shortlisted: 'Présélectionnée', accepted: 'Acceptée', declined: 'Refusée', withdrawn: 'Retirée' }, shortlist: 'Présélectionner', accept: 'Accepter', decline: 'Refuser', viewProfile: 'Voir le profil', message: 'Message', offer: 'Offre',
  boostT: 'Gagner en visibilité', boostSub: 'Les options payantes se paient à Kezzo hors de l’application. Un admin vérifie votre paiement et active l’option.', boostFeatured: 'Mettre mon profil en vedette', boostPromote: 'Promouvoir un service', boostSponsor: 'Sponsoriser une mission', boostNone: 'La visibilité payante n’est pas encore ouverte.', boostPrice: (a, d) => `${a} pour ${d} jours`,
  boostHow: ['Choisissez l’option ci-dessous.', 'Payez Kezzo avec l’un des comptes affichés et gardez le code de transaction.', 'Entrez le code et envoyez. Un admin l’approuve.'],
  country: 'Pays', pickCountry: 'Choisissez votre pays', reference: 'Code de transaction', note: 'Note (facultatif)', send: 'Envoyer', sent: 'Envoyé. Un admin vérifiera votre paiement.', pending: 'Vous avez déjà cette demande en attente.', history: 'Vos demandes', noAccounts: 'Aucun compte de paiement n’est défini pour ce pays.',
  boostKinds: { featured_creator: 'Profil en vedette', promoted_service: 'Service promu', sponsored_opportunity: 'Mission sponsorisée' }, boostStatuses: { pending: 'En attente', approved: 'Approuvé', rejected: 'Rejeté' }, chooseService: 'Choisissez un service', chooseGig: 'Choisissez une mission', none: 'Rien de disponible.',
};
export const gigWords = (lang: Lang): GigWords => (lang === 'fr' ? FR : EN);

/** A safe embeddable player for a pasted video or audio link, or null when the site is not supported (then a normal link is shown). */
export function embedFor(url: string | null | undefined): { src: string; audio: boolean } | null {
  if (!url) return null;
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  const h = u.hostname.replace(/^www\./, '').replace(/^m\./, '');
  const yt = (id: string | null | undefined) => (id && /^[\w-]{6,15}$/.test(id) ? { src: `https://www.youtube-nocookie.com/embed/${id}`, audio: false } : null);
  if (h === 'youtu.be') return yt(u.pathname.slice(1));
  if (h === 'youtube.com') { if (u.pathname.startsWith('/shorts/') || u.pathname.startsWith('/embed/')) return yt(u.pathname.split('/')[2]); return yt(u.searchParams.get('v')); }
  if (h === 'vimeo.com') { const id = u.pathname.split('/').filter(Boolean)[0]; return id && /^\d+$/.test(id) ? { src: `https://player.vimeo.com/video/${id}`, audio: false } : null; }
  if (h === 'soundcloud.com') return { src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(u.origin + u.pathname)}&visual=false`, audio: true };
  if (h === 'open.spotify.com') { const m = /^\/(track|album|playlist|episode|show)\/(\w+)/.exec(u.pathname); return m ? { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, audio: true } : null; }
  return null;
}
