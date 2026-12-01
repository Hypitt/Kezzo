import { Gamepad2, Store, Briefcase, CalendarDays, Home, MessageCircle, PlusCircle, Radio, Search, Swords, Image as ImageIcon, User, Users, Trophy, CalendarCheck, PiggyBank, Gift, Crown, Receipt, Palette, type LucideIcon } from 'lucide-react';
import type { Key } from './i18n';
import type { Lang } from './types';
import type { Tab } from '../state/Router';
import { CONTEST } from './contest';
import { MARKET } from './market';
import { FOOTBALL } from './footballText';
import { REFERRAL } from './referralText';
import { PREMIUM } from './premiumText';
import { ORDERS } from './ordersText';
import { creatorWords } from './creators';

/** The app menu groups related pages. Every page is still its own address (#/search, #/battles ...); nothing was removed. */
export interface NavGroup { id: string; icon: LucideIcon; tabs: Tab[]; name: Key | Record<Lang, string> }

export const GROUPS: NavGroup[] = [
  { id: 'explore', icon: Home, tabs: ['home', 'search', 'media'], name: { en: 'Explore', fr: 'Explorer', es: 'Explorar', pt: 'Explorar', hi: 'एक्सप्लोर' } },
  { id: 'community', icon: CalendarDays, tabs: ['market', 'creators', 'opportunities'], name: { en: 'Community', fr: 'Communauté', es: 'Comunidad', pt: 'Comunidade', hi: 'समुदाय' } },
  { id: 'create', icon: PlusCircle, tabs: ['create'], name: 'nav_create' },
  { id: 'connect', icon: Users, tabs: ['vsla', 'messages', 'groups'], name: { en: 'Chat', fr: 'Discussion', es: 'Chat', pt: 'Chat', hi: 'चैट' } },
  { id: 'arena', icon: Swords, tabs: ['football', 'contest', 'battles'], name: { en: 'Arena', fr: 'Arène', es: 'Arena', pt: 'Arena', hi: 'अरेना' } },
  { id: 'profile', icon: User, tabs: ['profile'], name: 'nav_profile' },
];

export const TAB_ICON: Partial<Record<Tab, LucideIcon>> = {
  home: Home, search: Search, media: ImageIcon, battles: Swords, live: Radio, contest: Trophy,
  community: CalendarCheck, opportunities: Briefcase, market: Store, football: Gamepad2, groups: Users, vsla: PiggyBank, messages: MessageCircle, invite: Gift, premium: Crown, orders: Receipt, creators: Palette,
};

const TAB_KEY: Partial<Record<Tab, Key>> = {
  home: 'nav_home', search: 'nav_search', media: 'nav_media', battles: 'nav_battles', live: 'nav_live',
  community: 'nav_community', opportunities: 'nav_opportunities', groups: 'nav_groups', vsla: 'nav_vsla', messages: 'nav_messages',
  create: 'nav_create', profile: 'nav_profile',
};

/** Go live is a part of the Battles page, so it belongs to the same menu item. */
export const BATTLES_LIVE: Record<Lang, string> = { en: 'Battles & Live', fr: 'Duels et direct', es: 'Duelos y directo', pt: 'Duelos e ao vivo', hi: 'बैटल और लाइव' };

// Events & polls live inside Opportunities; the live page is part of Battles.
export const groupOf = (tab: Tab): NavGroup | undefined => GROUPS.find((g) => g.tabs.includes(tab === 'live' ? 'battles' : tab === 'community' ? 'opportunities' : tab));

export function groupName(g: NavGroup, lang: Lang, t: (k: Key) => string): string {
  return typeof g.name === 'string' ? t(g.name) : g.name[lang];
}
export function tabName(tab: Tab, lang: Lang, t: (k: Key) => string): string {
  if (tab === 'contest') return CONTEST[lang].nav;
  if (tab === 'market') return MARKET[lang].title;
  if (tab === 'football') return FOOTBALL[lang].title;
  if (tab === 'invite') return REFERRAL[lang].nav;
  if (tab === 'premium') return PREMIUM[lang].nav;
  if (tab === 'orders') return ORDERS[lang].nav;
  if (tab === 'creators') return creatorWords(lang).title;
  if (tab === 'battles') return BATTLES_LIVE[lang];
  const k = TAB_KEY[tab];
  return k ? t(k) : tab;
}

// The page a group opens when its menu item is pressed: the one the person used last in that group.
const last: Record<string, Tab> = {};
export const rememberTab = (tab: Tab): void => { const g = groupOf(tab); if (g) last[g.id] = tab; };
export const groupTarget = (g: NavGroup): Tab => last[g.id] ?? g.tabs[0];
