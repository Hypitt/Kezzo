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
const EXTRA: Partial<Record<Lang, Partial<GigWords>>> = {
  es: {
  budget: 'Presupuesto', currency: 'Moneda', creatorType: 'Tipo de creador buscado', anyCreator: 'Cualquier creador', budgetShown: (b) => `Presupuesto: ${b}`, sponsored: 'Patrocinado',
  apply: 'Postularme como creador', applyT: 'Postularme a esta misión', applyMsg: '¿Por qué eres la persona indicada? (qué puedes entregar)', applyOffer: 'Tu precio (opcional)', applySend: 'Enviar candidatura', applied: 'Candidatura enviada.', withdraw: 'Retirar', needProfile: 'Crea y publica tu perfil de creador para postularte.', makeProfile: 'Crear mi perfil de creador', yourApp: 'Tu candidatura',
  appsT: (n) => `Candidaturas (${n})`, appsNone: 'Aún no hay candidaturas.', statuses: { new: 'Nueva', shortlisted: 'Preseleccionada', accepted: 'Aceptada', declined: 'Rechazada', withdrawn: 'Retirada' }, shortlist: 'Preseleccionar', accept: 'Aceptar', decline: 'Rechazar', viewProfile: 'Ver perfil', message: 'Mensaje', offer: 'Oferta',
  boostT: 'Gana más visibilidad', boostSub: 'Las opciones de pago se pagan a Kezzo fuera de la app. Un administrador revisa tu pago y activa la opción.', boostNone: 'La visibilidad de pago aún no está abierta.', chooseService: 'Elige un servicio', chooseGig: 'Elige una misión', none: 'Nada disponible.',
},
  pt: {
  budget: 'Orçamento', currency: 'Moeda', creatorType: 'Tipo de criador procurado', anyCreator: 'Qualquer criador', budgetShown: (b) => `Orçamento: ${b}`, sponsored: 'Patrocinado',
  apply: 'Candidatar-me como criador', applyT: 'Candidatar-me a esta missão', applyMsg: 'Por que você é a pessoa certa? (o que pode entregar)', applyOffer: 'Seu preço (opcional)', applySend: 'Enviar candidatura', applied: 'Candidatura enviada.', withdraw: 'Retirar', needProfile: 'Crie e publique seu perfil de criador para se candidatar.', makeProfile: 'Criar meu perfil de criador', yourApp: 'Sua candidatura',
  appsT: (n) => `Candidaturas (${n})`, appsNone: 'Ainda não há candidaturas.', statuses: { new: 'Nova', shortlisted: 'Pré-selecionada', accepted: 'Aceita', declined: 'Recusada', withdrawn: 'Retirada' }, shortlist: 'Pré-selecionar', accept: 'Aceitar', decline: 'Recusar', viewProfile: 'Ver perfil', message: 'Mensagem', offer: 'Oferta',
  boostT: 'Ganhe mais visibilidade', boostSub: 'As opções pagas são pagas ao Kezzo fora do app. Um administrador confere seu pagamento e ativa a opção.', boostNone: 'A visibilidade paga ainda não está aberta.', chooseService: 'Escolha um serviço', chooseGig: 'Escolha uma missão', none: 'Nada disponível.',
},
  hi: {
  budget: 'बजट', currency: 'मुद्रा', creatorType: 'चाहिए किस तरह का क्रिएटर', anyCreator: 'कोई भी क्रिएटर', budgetShown: (b) => `बजट: ${b}`, sponsored: 'प्रायोजित',
  apply: 'क्रिएटर के रूप में आवेदन करें', applyT: 'इस मिशन के लिए आवेदन करें', applyMsg: 'आप क्यों सही हैं? (आप क्या दे सकते हैं)', applyOffer: 'आपकी कीमत (वैकल्पिक)', applySend: 'आवेदन भेजें', applied: 'आवेदन भेजा गया।', withdraw: 'वापस लें', needProfile: 'आवेदन के लिए अपनी क्रिएटर प्रोफ़ाइल बनाएँ और प्रकाशित करें।', makeProfile: 'मेरी क्रिएटर प्रोफ़ाइल बनाएँ', yourApp: 'आपका आवेदन',
  appsT: (n) => `आवेदन (${n})`, appsNone: 'अभी कोई आवेदन नहीं।', statuses: { new: 'नया', shortlisted: 'शॉर्टलिस्ट', accepted: 'स्वीकृत', declined: 'अस्वीकृत', withdrawn: 'वापस लिया' }, shortlist: 'शॉर्टलिस्ट करें', accept: 'स्वीकार करें', decline: 'अस्वीकार करें', viewProfile: 'प्रोफ़ाइल देखें', message: 'संदेश', offer: 'ऑफ़र',
  boostT: 'ज़्यादा दृश्यता पाएँ', boostSub: 'सशुल्क विकल्पों का भुगतान ऐप के बाहर Kezzo को किया जाता है। एडमिन आपका भुगतान जाँचकर विकल्प चालू करता है।', boostNone: 'सशुल्क दृश्यता अभी उपलब्ध नहीं है।', chooseService: 'सेवा चुनें', chooseGig: 'मिशन चुनें', none: 'कुछ उपलब्ध नहीं।',
},
};
const MERGED: Partial<Record<Lang, GigWords>> = {};
export const gigWords = (lang: Lang): GigWords => {
  if (lang === 'fr') return FR;
  const extra = EXTRA[lang];
  if (!extra) return EN;
  return (MERGED[lang] ??= { ...EN, ...extra, statuses: { ...EN.statuses, ...extra.statuses } });
};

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
