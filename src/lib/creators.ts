import type { Lang } from './types';
import { compressImage } from './media';
import { CREATOR_ES, CREATOR_PT, CREATOR_HI } from './creatorsI18n';
import { fileExt } from './format';
import { publicFilePath, publicUrl } from './storage';
import { startUpload, MAX_UPLOAD_BYTES } from './upload';

/** Creators & Artists marketplace: shared types, small option lists and words (English and French; other languages show English). */
export const LOOKING_FOR = ['brand_collab', 'paid', 'events', 'sponsorship', 'music_collab', 'content_collab', 'partnership', 'freelance'] as const;
export const AVAILABLE_FOR = ['weddings', 'festivals', 'private_events', 'corporate', 'brand_shoots', 'online', 'other'] as const;
export const SOCIALS = ['instagram', 'tiktok', 'youtube', 'facebook', 'x', 'spotify', 'soundcloud', 'website'] as const;
export const VIS_KEYS = ['location', 'languages', 'social', 'experience', 'pricing', 'areas'] as const;
export const REQUEST_STATUSES = ['new', 'quoted', 'accepted', 'delivered', 'completed', 'declined', 'cancelled'] as const;

export interface Category { key: string; parent: string | null; names: Record<string, string>; sort: number; enabled: boolean }
export interface Card {
  user_id: string; stage_name: string; handle: string; display_name: string; avatar_url: string | null; photo_path?: string | null; cover_path: string | null; category: string; subcats: string[]; bio: string;
  country: string; city: string; languages: string[]; skills: string[]; social: Record<string, string>; experience: string; years_experience: number | null;
  starting_price: number | null; currency: string; price_contact: boolean; availability: 'available' | 'busy' | 'unavailable'; work_mode: 'remote' | 'in_person' | 'both';
  areas_served: string[]; looking_for: string[]; featured: boolean; created_at: string; avg_rating: number | null; review_count: number; is_fav: boolean;
}
export interface MyProfile {
  user_id: string; stage_name: string; category: string; subcats: string[]; bio: string; country: string; city: string; languages: string[]; skills: string[]; social: Record<string, string>;
  experience: string; years_experience: number | null; starting_price: number | null; currency: string; price_contact: boolean; availability: 'available' | 'busy' | 'unavailable';
  work_mode: 'remote' | 'in_person' | 'both'; areas_served: string[]; looking_for: string[]; cover_path: string | null; photo_path?: string | null; visibility: Record<string, boolean>; published: boolean; hidden: boolean;
}
export interface PortfolioItem { id: string; owner_id: string; kind: 'photo' | 'video' | 'audio' | 'work'; title: string; description: string; media_path: string | null; link: string | null; post_id: string | null; brand: string; year: number | null; public: boolean; hidden: boolean; created_at: string }
export interface Service {
  id: string; owner_id: string; title: string; description: string; category: string; photos: string[]; video_link: string | null; price: number | null; currency: string; price_contact: boolean;
  duration: string; delivery: string; available_for: string[]; country: string; city: string; remote: boolean; requirements: string; active: boolean; hidden: boolean; promoted_until: string | null; created_at: string;
}
export interface RequestRow {
  id: string; role: 'creator' | 'customer'; other_id: string; other_name: string; other_handle: string; service_title: string | null; need: string; description: string; deadline: string | null; location: string;
  budget: number | null; currency: string; deliverables: number | null; attachments: string[]; extra: string; status: (typeof REQUEST_STATUSES)[number]; quote_amount: number | null; quote_currency: string;
  quote_note: string; agreed_amount: number | null; reviewed: boolean; created_at: string;
}

export const titleCase = (s: string): string => s.trim().toLowerCase().replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase());
export const csv = (s: string, max = 10): string[] => Array.from(new Set(s.split(',').map((x) => x.trim()).filter(Boolean))).slice(0, max);
export const csvTitle = (s: string, max = 10): string[] => Array.from(new Set(csv(s, max).map(titleCase)));
export const catName = (cats: Category[], key: string, lang: Lang): string => { const c = cats.find((x) => x.key === key); return c ? (c.names[lang] ?? c.names.en ?? key) : key; };
export const isVisible = (v: Record<string, boolean> | undefined, k: string): boolean => (v ? v[k] !== false : true);

/** Uploads one picture (shrunk first) to the public bucket under the person's folder and returns its path. */
/** Picture shown on the marketplace: the creator's own marketplace photo, else the social profile picture. */
export const creatorAvatar = (c: { photo_path?: string | null; avatar_url: string | null }): string | null => (c.photo_path ? publicUrl('media-public', c.photo_path) : c.avatar_url);

export async function uploadPicture(file: File, ownerId: string): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('not_image');
  const small = await compressImage(file, 1280, 0.78);
  const path = publicFilePath(ownerId, `${crypto.randomUUID()}.${fileExt(small.name)}`);
  await startUpload({ bucket: 'media-public', path, file: small }).done;
  return path;
}

/** Uploads a video or audio file for the portfolio (no compression). Returns the storage path. */
export async function uploadMedia(file: File, ownerId: string, kind: 'video' | 'audio', onProgress?: (pct: number) => void): Promise<string> {
  if (!file.type.startsWith(`${kind}/`)) throw new Error('bad_type');
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('too_big');
  const path = publicFilePath(ownerId, `${crypto.randomUUID()}.${fileExt(file.name)}`);
  await startUpload({ bucket: 'media-public', path, file, onProgress: (sent, total) => onProgress?.(total ? Math.round((sent / total) * 100) : 0) }).done;
  return path;
}

export interface CreatorWords {
  title: string; sub: string; become: string; myDash: string; search: string; allCats: string; anyCountry: string; anyLang: string; minPrice: string; maxPrice: string; availOnly: string; anyMode: string;
  minRating: string; minYears: string; anySub: string; anyLooking: string; filters: string; saved: string; browse: string; none: string; more: string; featured: string;
  startingAt: string; contactPrice: string; avail: Record<string, string>; mode: Record<string, string>; looking: Record<string, string>; availFor: Record<string, string>; social: Record<string, string>;
  vis: Record<string, string>; statuses: Record<string, string>;
  hire: string; message: string; save: string; unsave: string; about: string; portfolio: string; services: string; experience: string; reviews: string; links: string; areas: string; langs: string; skills: string;
  emptyPortfolio: string; emptyServices: string; emptyReviews: string; yearsExp: (n: number) => string; ratingOf: (a: number, n: number) => string; notFound: string; openPost: string; play: string; listen: string; watch: string;
  hireT: string; hireNeed: string; hireDesc: string; hireDate: string; hireLoc: string; hireBudget: string; hireCurrency: string; hireCount: string; hireFiles: string; hireExtra: string; hireSend: string; hireSent: string; hireFor: (s: string) => string; hireNote: string; addFile: string;
  dash: string; dashNote: string; tabOverview: string; tabProfile: string; tabPortfolio: string; tabServices: string; tabRequests: string; tabReviews: string; tabSettings: string;
  published: string; draft: string; publish: string; unpublish: string; earnings: string; earningsNote: string; openProfile: string; needProfile: string;
  fStage: string; fCategory: string; fSubs: string; fBio: string; fCountry: string; fCity: string; fLangs: string; fLangsHint: string; fSkills: string; fSkillsHint: string; fExperience: string; fYears: string; fPrice: string; fPriceContact: string; fAvail: string; fMode: string;
  fAreas: string; fAreasHint: string; fLooking: string; fCover: string; fSocial: string; visT: string; visHelp: string; saveBtn: string; savedMsg: string; change: string; remove: string;
  addItem: string; itemKind: Record<string, string>; fTitle: string; fDesc: string; fLink: string; fLinkHint: string; fBrand: string; fYear: string; fPublic: string; fFromPost: string; fPhoto: string; addBtn: string; del: string; delAsk: string; edit: string; cancel: string; upload: string;
  newService: string; fServiceCat: string; fDuration: string; fDelivery: string; fAvailFor: string; fRemote: string; fReq: string; fActive: string; fPhotos: string; fVideo: string; fPriceContactSvc: string; inactive: string;
  accept: string; decline: string; quote: string; deliver: string; acceptQuote: string; cancelReq: string; complete: string; msg: string; quoteAmount: string; quoteNote: string; sendQuote: string; yourQuote: string; theirBudget: string; deadline: string; deliverables: string;
  leaveReview: string; reviewPh: string; sendReview: string; reviewedYes: string; forCustomers: string; fromCustomers: string; emptyReq: string; asCreator: string; asCustomer: string; attach: string; done: string;
  stepProfile: string; stepWork: string; stepService: string; stepPublish: string; createIntro: string; moreDetails: string; liveNow: string; goPublish: string; optional: string; waitingReq: (n: number) => string; seeAll: string; startHere: string; beFirst: string;
  errors: Record<string, string>; err: string; report: string; preview: string; previewHint: string; nextSteps: string;
}

const EN: CreatorWords = {
  title: 'Creators & artists', sub: 'Hire musicians, DJs, dancers, photographers, content creators and other creative professionals.', become: 'Create my creator profile', myDash: 'My creator space',
  search: 'Search by name, skill or style', allCats: 'All categories', anyCountry: 'Any country', anyLang: 'Any language', minPrice: 'Min price', maxPrice: 'Max price', availOnly: 'Available now only', anyMode: 'Remote or in person',
  minRating: 'Minimum rating', minYears: 'Minimum years of experience', anySub: 'Any type of service', anyLooking: 'Looking for…', filters: 'Filters', saved: 'Saved', browse: 'Browse', none: 'No creators found. Try fewer filters.', more: 'Show more', featured: 'Featured',
  startingAt: 'From', contactPrice: 'Contact for pricing', avail: { available: 'Available', busy: 'Busy', unavailable: 'Not available' }, mode: { remote: 'Remote', in_person: 'In person', both: 'Remote & in person' },
  looking: { brand_collab: 'Brand collaborations', paid: 'Paid opportunities', events: 'Events', sponsorship: 'Sponsorships', music_collab: 'Music collaborations', content_collab: 'Content collaborations', partnership: 'Creative partnerships', freelance: 'Freelance projects' },
  availFor: { weddings: 'Weddings', festivals: 'Festivals', private_events: 'Private events', corporate: 'Corporate events', brand_shoots: 'Brand shoots', online: 'Online', other: 'Other' },
  social: { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', x: 'X', spotify: 'Spotify', soundcloud: 'SoundCloud', website: 'Website' },
  vis: { location: 'Country and city', languages: 'Languages', social: 'Social links', experience: 'Experience', pricing: 'Starting price', areas: 'Areas served' },
  statuses: { new: 'New', quoted: 'Quote sent', accepted: 'In progress', delivered: 'Delivered', completed: 'Completed', declined: 'Declined', cancelled: 'Cancelled' },
  hire: 'Hire this creator', message: 'Message', save: 'Save', unsave: 'Saved', about: 'About', portfolio: 'Portfolio', services: 'Services', experience: 'Experience and previous work', reviews: 'Reviews', links: 'Links', areas: 'Areas served', langs: 'Languages', skills: 'Skills',
  emptyPortfolio: 'No work shown yet.', emptyServices: 'No services yet. You can still send a request.', emptyReviews: 'No reviews yet.', yearsExp: (n) => `${n} years of experience`, ratingOf: (a, n) => `${a.toFixed(1)} ★ (${n})`, notFound: 'This creator profile is not available.', openPost: 'Open on Kezzo', play: 'Play', listen: 'Listen', watch: 'Watch',
  hireT: 'Request a collaboration', hireNeed: 'What do you need? (short title)', hireDesc: 'Describe your project', hireDate: 'Date or deadline', hireLoc: 'Location', hireBudget: 'Budget', hireCurrency: 'Currency', hireCount: 'Number of deliverables', hireFiles: 'Photos or reference material (up to 5)', hireExtra: 'Additional requirements', hireSend: 'Send request', hireSent: 'Request sent. The creator will reply here and in Messages.', hireFor: (s) => `About: ${s}`,
  hireNote: 'Payments are agreed between you and the creator.', addFile: 'Add picture',
  dash: 'My creator space', dashNote: '', tabOverview: 'Home', tabProfile: 'Profile', tabPortfolio: 'Portfolio', tabServices: 'Services', tabRequests: 'Requests', tabReviews: 'Reviews', tabSettings: 'Settings',
  published: 'Published: visible in the creators directory', draft: 'Not published yet: only you can see it', publish: 'Publish my profile', unpublish: 'Unpublish', earnings: 'Completed projects', earningsNote: '', openProfile: 'See my public profile', needProfile: 'Create your creator profile first (Profile tab).',
  fStage: 'Name or stage name', fCategory: 'Main category', fSubs: 'Specialties (tap to select)', fBio: 'Short bio', fCountry: 'Country', fCity: 'City', fLangs: 'Languages', fLangsHint: 'Separate with commas: French, English', fSkills: 'Skills', fSkillsHint: 'Separate with commas: live singing, mixing, retouching', fExperience: 'Experience and previous work', fYears: 'Years of experience', fPrice: 'Starting price', fPriceContact: 'Contact for pricing instead', fAvail: 'Availability', fMode: 'Work mode',
  fAreas: 'Areas or countries served', fAreasHint: 'Separate with commas: Montréal, Canada, Online', fLooking: 'I am looking for', fCover: 'Cover picture', fSocial: 'Social media links (https://…)', visT: 'What visitors can see', visHelp: 'Untick anything you prefer to keep private. Your name, category, bio, portfolio and services are always shown on a published profile.', saveBtn: 'Save', savedMsg: 'Saved.', change: 'Change', remove: 'Remove',
  addItem: 'Add to portfolio', itemKind: { photo: 'Photo', video: 'Video', audio: 'Audio / music', work: 'Previous work' }, fTitle: 'Title', fDesc: 'Description', fLink: 'Link to the video or audio', fLinkHint: 'YouTube, Vimeo, SoundCloud, Spotify… (https://)', fBrand: 'Brand or client', fYear: 'Year', fPublic: 'Show publicly', fFromPost: 'Or pick one of your Kezzo posts', fPhoto: 'Picture', addBtn: 'Add', del: 'Delete', delAsk: 'Delete this?', edit: 'Edit', cancel: 'Cancel', upload: 'Upload picture',
  newService: 'Add a service', fServiceCat: 'Category', fDuration: 'Duration (e.g. 1 hour)', fDelivery: 'Delivery or availability (e.g. delivery in 5 days)', fAvailFor: 'Available for', fRemote: 'Can be done remotely', fReq: 'Additional requirements', fActive: 'Active (visible to clients)', fPhotos: 'Photos (up to 5)', fVideo: 'Video link (optional)', fPriceContactSvc: 'Contact for pricing', inactive: 'Hidden',
  accept: 'Accept', decline: 'Decline', quote: 'Send quote', deliver: 'Mark delivered', acceptQuote: 'Accept quote', cancelReq: 'Cancel', complete: 'Confirm completed', msg: 'Message', quoteAmount: 'Quote amount', quoteNote: 'What the quote includes', sendQuote: 'Send', yourQuote: 'Quote', theirBudget: 'Budget', deadline: 'Deadline', deliverables: 'Deliverables',
  leaveReview: 'Leave a review', reviewPh: 'Write a short review (optional)', sendReview: 'Send review', reviewedYes: 'Review sent', forCustomers: 'As a client', fromCustomers: 'As a creator', emptyReq: 'No requests yet.', asCreator: 'Received', asCustomer: 'Sent', attach: 'Attached', done: 'Done.',
  stepProfile: 'Create your profile', stepWork: 'Add your work (photos, videos, music)', stepService: 'Add a service people can hire you for', stepPublish: 'Publish your profile', createIntro: 'Tell people who you are. Fill in the basics now, you can add more later.', moreDetails: 'More details (optional)', liveNow: 'Your profile is live', goPublish: 'Publish my profile now', optional: 'optional', waitingReq: (n) => `${n} request${n > 1 ? 's' : ''} waiting for you`, seeAll: 'See them', startHere: 'Start here', beFirst: 'No creators here yet. Be the first!',
  errors: { sensitive_data: 'This looks like a card number, bank detail, PIN or password. Remove it.', bad_link: 'Links must start with https://', plan_limit_creator_services: 'You reached the number of services allowed on your plan.', plan_limit_creator_portfolio: 'You reached the portfolio limit of your plan.', rate_limited: 'Too many requests today. Try again tomorrow.', creator_unavailable: 'This creator is not available.', own_profile: 'This is your own profile.', not_completed: 'You can review once the project is completed.', already_reviewed: 'You already reviewed this project.', bad_status: 'That action is not possible now.', bad_amount: 'Enter a valid amount.', closed: 'This mission is closed.', already_applied: 'You already applied.', creator_profile_required: 'Create and publish your creator profile first.', boost_disabled: 'Paid visibility is not open yet.', duplicate: 'This reference was already used.', own_item: 'This is your own post.', not_found: 'Not found.', bad_service: 'This service is no longer available.', bad_file: 'A picture could not be attached. Remove it and try again.', not_signed_in: 'Please sign in first.' },
  err: 'Something went wrong. Try again.', report: 'Report', preview: 'Preview', previewHint: 'How visitors see your card', nextSteps: 'Next steps',
};

const FR: CreatorWords = {
  title: 'Créateurs et artistes', sub: 'Engagez des musiciens, DJ, danseurs, photographes, créateurs de contenu et autres professionnels créatifs.', become: 'Créer mon profil de créateur', myDash: 'Mon espace créateur',
  search: 'Rechercher par nom, talent ou style', allCats: 'Toutes les catégories', anyCountry: 'Tous les pays', anyLang: 'Toutes les langues', minPrice: 'Prix min', maxPrice: 'Prix max', availOnly: 'Disponibles maintenant', anyMode: 'À distance ou sur place',
  minRating: 'Note minimale', minYears: 'Années d’expérience minimum', anySub: 'Tout type de service', anyLooking: 'Recherche…', filters: 'Filtres', saved: 'Favoris', browse: 'Parcourir', none: 'Aucun créateur trouvé. Essayez moins de filtres.', more: 'Voir plus', featured: 'En vedette',
  startingAt: 'À partir de', contactPrice: 'Prix sur demande', avail: { available: 'Disponible', busy: 'Occupé', unavailable: 'Indisponible' }, mode: { remote: 'À distance', in_person: 'Sur place', both: 'À distance et sur place' },
  looking: { brand_collab: 'Collaborations avec des marques', paid: 'Opportunités rémunérées', events: 'Événements', sponsorship: 'Sponsoring', music_collab: 'Collaborations musicales', content_collab: 'Collaborations de contenu', partnership: 'Partenariats créatifs', freelance: 'Projets freelance' },
  availFor: { weddings: 'Mariages', festivals: 'Festivals', private_events: 'Événements privés', corporate: 'Événements d’entreprise', brand_shoots: 'Shootings de marque', online: 'En ligne', other: 'Autre' },
  social: { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', x: 'X', spotify: 'Spotify', soundcloud: 'SoundCloud', website: 'Site web' },
  vis: { location: 'Pays et ville', languages: 'Langues', social: 'Liens de réseaux sociaux', experience: 'Expérience', pricing: 'Prix de départ', areas: 'Zones desservies' },
  statuses: { new: 'Nouvelle', quoted: 'Devis envoyé', accepted: 'En cours', delivered: 'Livrée', completed: 'Terminée', declined: 'Refusée', cancelled: 'Annulée' },
  hire: 'Engager ce créateur', message: 'Message', save: 'Enregistrer', unsave: 'Enregistré', about: 'À propos', portfolio: 'Portfolio', services: 'Services', experience: 'Expérience et travaux précédents', reviews: 'Avis', links: 'Liens', areas: 'Zones desservies', langs: 'Langues', skills: 'Compétences',
  emptyPortfolio: 'Aucun travail affiché pour l’instant.', emptyServices: 'Aucun service pour l’instant. Vous pouvez quand même envoyer une demande.', emptyReviews: 'Aucun avis pour l’instant.', yearsExp: (n) => `${n} ans d’expérience`, ratingOf: (a, n) => `${a.toFixed(1)} ★ (${n})`, notFound: 'Ce profil de créateur n’est pas disponible.', openPost: 'Ouvrir sur Kezzo', play: 'Lire', listen: 'Écouter', watch: 'Regarder',
  hireT: 'Demander une collaboration', hireNeed: 'De quoi avez-vous besoin ? (titre court)', hireDesc: 'Décrivez votre projet', hireDate: 'Date ou échéance', hireLoc: 'Lieu', hireBudget: 'Budget', hireCurrency: 'Devise', hireCount: 'Nombre de livrables', hireFiles: 'Photos ou références (jusqu’à 5)', hireExtra: 'Exigences supplémentaires', hireSend: 'Envoyer la demande', hireSent: 'Demande envoyée. Le créateur répondra ici et dans Messages.', hireFor: (s) => `À propos de : ${s}`,
  hireNote: 'Le paiement est convenu entre vous et le créateur.', addFile: 'Ajouter une image',
  dash: 'Mon espace créateur', dashNote: '', tabOverview: 'Accueil', tabProfile: 'Profil', tabPortfolio: 'Portfolio', tabServices: 'Services', tabRequests: 'Demandes', tabReviews: 'Avis', tabSettings: 'Réglages',
  published: 'Publié : visible dans l’annuaire des créateurs', draft: 'Pas encore publié : vous seul le voyez', publish: 'Publier mon profil', unpublish: 'Dépublier', earnings: 'Projets terminés', earningsNote: '', openProfile: 'Voir mon profil public', needProfile: 'Créez d’abord votre profil de créateur (onglet Profil).',
  fStage: 'Nom ou nom de scène', fCategory: 'Catégorie principale', fSubs: 'Spécialités (touchez pour choisir)', fBio: 'Courte biographie', fCountry: 'Pays', fCity: 'Ville', fLangs: 'Langues', fLangsHint: 'Séparez par des virgules : français, anglais', fSkills: 'Compétences', fSkillsHint: 'Séparez par des virgules : chant live, mixage, retouche', fExperience: 'Expérience et travaux précédents', fYears: 'Années d’expérience', fPrice: 'Prix de départ', fPriceContact: 'Prix sur demande à la place', fAvail: 'Disponibilité', fMode: 'Mode de travail',
  fAreas: 'Zones ou pays desservis', fAreasHint: 'Séparez par des virgules : Montréal, Canada, En ligne', fLooking: 'Je recherche', fCover: 'Image de couverture', fSocial: 'Liens de réseaux sociaux (https://…)', visT: 'Ce que les visiteurs voient', visHelp: 'Décochez ce que vous préférez garder privé. Votre nom, catégorie, bio, portfolio et services sont toujours affichés sur un profil publié.', saveBtn: 'Enregistrer', savedMsg: 'Enregistré.', change: 'Changer', remove: 'Retirer',
  addItem: 'Ajouter au portfolio', itemKind: { photo: 'Photo', video: 'Vidéo', audio: 'Audio / musique', work: 'Travail précédent' }, fTitle: 'Titre', fDesc: 'Description', fLink: 'Lien vers la vidéo ou l’audio', fLinkHint: 'YouTube, Vimeo, SoundCloud, Spotify… (https://)', fBrand: 'Marque ou client', fYear: 'Année', fPublic: 'Afficher publiquement', fFromPost: 'Ou choisissez une de vos publications Kezzo', fPhoto: 'Image', addBtn: 'Ajouter', del: 'Supprimer', delAsk: 'Supprimer ceci ?', edit: 'Modifier', cancel: 'Annuler', upload: 'Téléverser une image',
  newService: 'Ajouter un service', fServiceCat: 'Catégorie', fDuration: 'Durée (ex. 1 heure)', fDelivery: 'Livraison ou disponibilité (ex. livraison en 5 jours)', fAvailFor: 'Disponible pour', fRemote: 'Réalisable à distance', fReq: 'Exigences supplémentaires', fActive: 'Actif (visible par les clients)', fPhotos: 'Photos (jusqu’à 5)', fVideo: 'Lien vidéo (facultatif)', fPriceContactSvc: 'Prix sur demande', inactive: 'Masqué',
  accept: 'Accepter', decline: 'Refuser', quote: 'Envoyer un devis', deliver: 'Marquer comme livré', acceptQuote: 'Accepter le devis', cancelReq: 'Annuler', complete: 'Confirmer terminé', msg: 'Message', quoteAmount: 'Montant du devis', quoteNote: 'Ce que le devis comprend', sendQuote: 'Envoyer', yourQuote: 'Devis', theirBudget: 'Budget', deadline: 'Échéance', deliverables: 'Livrables',
  leaveReview: 'Laisser un avis', reviewPh: 'Écrivez un court avis (facultatif)', sendReview: 'Envoyer l’avis', reviewedYes: 'Avis envoyé', forCustomers: 'En tant que client', fromCustomers: 'En tant que créateur', emptyReq: 'Aucune demande pour l’instant.', asCreator: 'Reçues', asCustomer: 'Envoyées', attach: 'Pièces jointes', done: 'Fait.',
  stepProfile: 'Créez votre profil', stepWork: 'Ajoutez vos réalisations (photos, vidéos, musique)', stepService: 'Ajoutez un service pour lequel on peut vous engager', stepPublish: 'Publiez votre profil', createIntro: 'Dites qui vous êtes. Remplissez l’essentiel maintenant, vous pourrez compléter plus tard.', moreDetails: 'Plus de détails (facultatif)', liveNow: 'Votre profil est en ligne', goPublish: 'Publier mon profil maintenant', optional: 'facultatif', waitingReq: (n) => `${n} demande${n > 1 ? 's' : ''} en attente`, seeAll: 'Voir', startHere: 'Commencez ici', beFirst: 'Aucun créateur ici pour l’instant. Soyez le premier !',
  errors: { sensitive_data: 'Cela ressemble à un numéro de carte, une info bancaire, un PIN ou un mot de passe. Retirez-le.', bad_link: 'Les liens doivent commencer par https://', plan_limit_creator_services: 'Vous avez atteint le nombre de services permis par votre plan.', plan_limit_creator_portfolio: 'Vous avez atteint la limite de portfolio de votre plan.', rate_limited: 'Trop de demandes aujourd’hui. Réessayez demain.', creator_unavailable: 'Ce créateur n’est pas disponible.', own_profile: 'C’est votre propre profil.', not_completed: 'Vous pouvez laisser un avis une fois le projet terminé.', already_reviewed: 'Vous avez déjà donné votre avis sur ce projet.', bad_status: 'Cette action n’est pas possible maintenant.', bad_amount: 'Entrez un montant valide.', closed: 'Cette mission est fermée.', already_applied: 'Vous avez déjà postulé.', creator_profile_required: 'Créez et publiez d’abord votre profil de créateur.', boost_disabled: 'La visibilité payante n’est pas encore ouverte.', duplicate: 'Cette référence a déjà été utilisée.', own_item: 'C’est votre propre annonce.', not_found: 'Introuvable.' },
  err: 'Une erreur est survenue. Réessayez.', report: 'Signaler', preview: 'Aperçu', previewHint: 'Comment les visiteurs voient votre carte', nextSteps: 'Prochaines étapes',
};

const OTHER: Partial<Record<Lang, Partial<CreatorWords>>> = { es: CREATOR_ES, pt: CREATOR_PT, hi: CREATOR_HI };
const MERGED: Partial<Record<Lang, CreatorWords>> = {};
export const creatorWords = (lang: Lang): CreatorWords => {
  if (lang === 'fr') return FR;
  const extra = OTHER[lang];
  if (!extra) return EN;
  const hit = MERGED[lang];
  if (hit) return hit;
  const m: CreatorWords = { ...EN, ...extra, avail: { ...EN.avail, ...extra.avail }, mode: { ...EN.mode, ...extra.mode }, looking: { ...EN.looking, ...extra.looking }, availFor: { ...EN.availFor, ...extra.availFor }, social: { ...EN.social, ...extra.social }, vis: { ...EN.vis, ...extra.vis }, statuses: { ...EN.statuses, ...extra.statuses }, itemKind: { ...EN.itemKind, ...extra.itemKind }, errors: { ...EN.errors, ...extra.errors } };
  MERGED[lang] = m;
  return m;
};
export function creatorError(lang: Lang, message: string): string {
  const w = creatorWords(lang);
  const k = Object.keys(w.errors).find((e) => message.includes(e));
  return k ? w.errors[k] : `${w.err} (${message.slice(0, 80)})`;
}
