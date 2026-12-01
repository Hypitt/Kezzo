import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { useAuth } from '../state/Auth';
import type { Lang } from './types';

/** Starting a battle or a live stream needs a minimum number of followers (the server decides; this only explains it). */
export interface BroadcastStatus { loaded: boolean; allowed: boolean; followers: number; min: number }

let cache: { uid: string; at: number; value: BroadcastStatus } | null = null;

export function useBroadcast(): BroadcastStatus {
  const { user } = useAuth();
  const [s, setS] = useState<BroadcastStatus>({ loaded: false, allowed: true, followers: 0, min: 500 });
  useEffect(() => {
    if (!user) return;
    if (cache && cache.uid === user.id && Date.now() - cache.at < 60_000) { setS(cache.value); return; }
    let live = true;
    void supabase.rpc('broadcast_status').then(({ data }) => {
      if (!live || !data) return;
      const d = data as { followers: number; min: number; allowed: boolean };
      const value = { loaded: true, allowed: d.allowed, followers: d.followers, min: d.min };
      cache = { uid: user.id, at: Date.now(), value };
      setS(value);
    });
    return () => { live = false; };
  }, [user]);
  return s;
}

export const BROADCAST: Record<Lang, { title: (kind: 'battle' | 'live') => string; text: (n: number, min: number) => string; error: string }> = {
  en: { title: (k) => (k === 'battle' ? 'Starting a battle unlocks at 500 followers' : 'Going live unlocks at 500 followers'), text: (n, m) => `You have ${n} of ${m} followers. You can still watch, vote, comment and join battles and lives others start.`, error: 'You need more followers to start a battle or a live.' },
  fr: { title: (k) => (k === 'battle' ? 'Lancer un duel se débloque à 500 abonnés' : 'Passer en direct se débloque à 500 abonnés'), text: (n, m) => `Vous avez ${n} abonnés sur ${m}. Vous pouvez quand même regarder, voter, commenter et participer aux duels et directs des autres.`, error: 'Il vous faut plus d’abonnés pour lancer un duel ou un direct.' },
  es: { title: (k) => (k === 'battle' ? 'Iniciar una batalla se desbloquea con 500 seguidores' : 'Salir en vivo se desbloquea con 500 seguidores'), text: (n, m) => `Tienes ${n} de ${m} seguidores. Aun así puedes mirar, votar, comentar y unirte a las batallas y directos de otros.`, error: 'Necesitas más seguidores para iniciar una batalla o un directo.' },
  pt: { title: (k) => (k === 'battle' ? 'Iniciar uma batalha é liberado com 500 seguidores' : 'Entrar ao vivo é liberado com 500 seguidores'), text: (n, m) => `Você tem ${n} de ${m} seguidores. Você ainda pode assistir, votar, comentar e participar das batalhas e lives dos outros.`, error: 'Você precisa de mais seguidores para iniciar uma batalha ou uma live.' },
  hi: { title: (k) => (k === 'battle' ? '500 फ़ॉलोअर पर बैटल शुरू करना खुलता है' : '500 फ़ॉलोअर पर लाइव जाना खुलता है'), text: (n, m) => `आपके ${m} में से ${n} फ़ॉलोअर हैं। आप फिर भी दूसरों के बैटल और लाइव देख सकते हैं, वोट, टिप्पणी और हिस्सा ले सकते हैं।`, error: 'बैटल या लाइव शुरू करने के लिए और फ़ॉलोअर चाहिए।' },
};

export const broadcastError = (lang: Lang, message: string): string | null => (message.includes('followers_required') ? BROADCAST[lang].error : null);
