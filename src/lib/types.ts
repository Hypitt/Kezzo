export type Lang = 'en' | 'fr' | 'es' | 'pt' | 'hi';
/** Languages Kezzo speaks, in the order of the language menu (each shown in its own language). */
export const LANGS: ReadonlyArray<{ code: Lang; label: string; short: string }> = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'es', label: 'Español', short: 'ES' },
  { code: 'pt', label: 'Português', short: 'PT' },
  { code: 'hi', label: 'हिन्दी', short: 'HI' },
];
export const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.code === v);

export interface PublicProfile {
  id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
}

export interface Profile extends PublicProfile {
  bio: string;
  generation: 'Gen Z' | 'Millennial' | 'Other' | null;
  status_text: string | null;
  status_expires_at: string | null;
  status_image_url: string | null;
  language: Lang;
  dm_policy: 'everyone' | 'followers' | 'nobody';
  email_messages: boolean;
  email_prefs?: Record<string, boolean>;
  show_on_home: boolean;
  cover_url: string | null;
  created_at: string;
}

export interface Wallet {
  voting_coins: number;
  reward_coins: number;
  last_claim_month: string;
}

export type PostKind = 'text' | 'photo' | 'audio' | 'video';

export interface Post {
  id: string;
  author_id: string;
  kind: PostKind;
  title: string;
  body: string;
  media_bucket: 'media-public' | 'media-paid' | null;
  media_path: string | null;
  /** Extra photos after the first one (photo posts only, up to 9). */
  media_extra?: string[] | null;
  duration_seconds: number | null;
  download_price: number;
  created_at: string;
  author: PublicProfile;
  likes: number;
  comments: number;
  liked: boolean;
  unlocked: boolean;
}

export const BATTLE_CATEGORIES = [
  'roasting', 'dance', 'singing', 'debate', 'comedy', 'genz_vs_millennial', 'clout', 'custom',
] as const;
export type BattleCategory = (typeof BATTLE_CATEGORIES)[number];
export type BattleStatus = 'open' | 'live' | 'ended';

export interface Contender {
  user_id: string;
  score: number;
  muted: boolean;
  joined_at: string;
  profile: PublicProfile;
}

export interface Battle {
  id: string;
  host_id: string;
  title: string;
  category: BattleCategory;
  custom_theme: string | null;
  mode: 'video' | 'audio';
  topic: string;
  total_rounds: number;
  current_round: number;
  max_contenders: number;
  entry_fee: number;
  prize_pool: number;
  status: BattleStatus;
  winner_id: string | null;
  host_competes: boolean;
  public_weight: number;
  highlight_post_id: string | null;
  round_seconds: number;
  timer_ends_at: string | null;
  created_at: string;
  host: PublicProfile;
  contenders: Contender[];
}

export interface ChatMessage {
  id: string;
  room_type: 'battle' | 'group';
  room_id: string;
  author_id: string;
  body: string;
  created_at: string;
  file_path: string | null;
  file_name: string | null;
  file_type: string | null;
  file_size: number | null;
  author?: PublicProfile;
}

export interface DirectMessage {
  id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  audio_path?: string | null;
  audio_seconds?: number | null;
  listing_id?: string | null;
  read_at: string | null;
  created_at: string;
}

export interface Group {
  id: string;
  owner_id: string;
  name: string;
  tagline: string;
  category: string;
  member_count: number;
  join_policy: 'open' | 'invite';
  featured?: boolean;
  created_at: string;
}

export type GroupRole = 'owner' | 'admin' | 'member';

export interface GroupMember {
  user_id: string;
  role: GroupRole;
  profile: PublicProfile;
}

/** One row of the battle scoreboard (calculated by the database). */
export interface Standing {
  user_id: string;
  public_points: number;
  public_pct: number;
  judge_avg: number;
  judge_pct: number;
  final_pct: number;
}

export interface JudgeScore {
  judge_id: string;
  contender_id: string;
  round: number;
  score: number;
  comment: string;
  updated_at: string;
}

export interface AiVerdict {
  id: string;
  battle_id: string;
  winner_id: string | null;
  verdict: string;
  highlights: string[];
  created_at: string;
}

export interface LiveStream {
  id: string;
  host_id: string;
  title: string;
  kind: 'solo' | 'group';
  mode: 'video' | 'audio';
  max_guests: number;
  status: 'live' | 'ended';
  created_at: string;
  ends_at?: string | null;
  host: PublicProfile;
}

export interface LiveGuest {
  user_id: string;
  status: 'requested' | 'approved';
  profile: PublicProfile;
}

export interface EventRow {
  id: string;
  host_id: string;
  title: string;
  description: string;
  starts_at: string;
  ends_at: string | null;
  location: string;
  link: string | null;
  cover_path: string | null;
  created_at: string;
  host: PublicProfile;
  going?: number;
  me?: boolean;
}
