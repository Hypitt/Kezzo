import type { VercelRequest, VercelResponse } from '@vercel/node';
import { adminClient, authenticate, HttpError, readBody, UUID_RE } from './server';
import { optOutSignature } from './optout';

/**
 * POST /api/notify-message  { kind: 'request' | 'request_update' | 'application' | 'review' | 'follower', id }
 * Called by the browser of the person who just did the action. Emails the other person with a generic text (no names, no content),
 * only when they turned that kind of email on in Settings. Limited to one email per person, kind and item in a while.
 * Needs RESEND_API_KEY and EMAIL_FROM; without them it quietly does nothing.
 */
type Kind = 'request' | 'request_update' | 'application' | 'review' | 'follower';
const DEFAULT_ON: Record<string, boolean> = { requests: true, applications: true, reviews: true, followers: false };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

const TEXT: Record<'en' | 'fr', Record<string, { subject: string; body: string }>> = {
  en: {
    requests: { subject: 'There is news about a request on Kezzo', body: 'A collaboration request has a new update. Open Kezzo to see it and reply.' },
    applications: { subject: 'New application to your mission on Kezzo', body: 'Someone applied to one of your missions. Open Kezzo to see it.' },
    reviews: { subject: 'You received a review on Kezzo', body: 'A new review was added to your creator profile. Open Kezzo to read it.' },
    followers: { subject: 'You have a new follower on Kezzo', body: 'Someone new follows you on Kezzo.' },
  },
  fr: {
    requests: { subject: 'Du nouveau sur une demande Kezzo', body: 'Une demande de collaboration a une mise à jour. Ouvrez Kezzo pour la voir et répondre.' },
    applications: { subject: 'Nouvelle candidature à votre mission sur Kezzo', body: 'Quelqu’un a postulé à l’une de vos missions. Ouvrez Kezzo pour la voir.' },
    reviews: { subject: 'Vous avez reçu un avis sur Kezzo', body: 'Un nouvel avis a été ajouté à votre profil de créateur. Ouvrez Kezzo pour le lire.' },
    followers: { subject: 'Vous avez un nouvel abonné sur Kezzo', body: 'Une nouvelle personne vous suit sur Kezzo.' },
  },
};

function siteUrl(host: string | undefined): string {
  const configured = process.env.SITE_URL?.trim().replace(/\/+$/, '');
  if (configured && /^https?:\/\//.test(configured)) return configured;
  return `https://${host ?? 'kezzo.vercel.app'}`;
}

export async function handleEvent(req: VercelRequest, res: VercelResponse): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) { res.status(200).json({ sent: false, reason: 'not_configured' }); return; }
  const { user, db } = await authenticate(req);
  const body = readBody(req);
  const kind = body.kind as Kind;
  const id = body.id;
  if (!['request', 'request_update', 'application', 'review', 'follower'].includes(kind) || typeof id !== 'string' || !UUID_RE.test(id)) throw new HttpError(400, 'Invalid request');
  const skip = (reason: string) => res.status(200).json({ sent: false, reason });
  const fresh = (iso: string, min = 3) => Date.now() - new Date(iso).getTime() <= min * 60_000;
  const site = siteUrl(req.headers.host);

  let to = '';
  let cat = 'requests';
  let logKind: 'request' | 'application' | 'review' | 'follower' = 'request';
  let room: string | null = id;
  let link = `${site}/#/creators/me`;
  let windowMin = 10;

  if (kind === 'request' || kind === 'request_update') {
    const { data: r } = await db.from('creator_requests').select('customer_id,creator_id,created_at,updated_at').eq('id', id).maybeSingle();
    if (!r || ![r.customer_id, r.creator_id].includes(user.id)) throw new HttpError(404, 'Not found');
    if (!fresh(kind === 'request' ? r.created_at : r.updated_at)) return skip('not_needed');
    to = r.customer_id === user.id ? r.creator_id : r.customer_id;
  } else if (kind === 'application') {
    // id is the mission (opportunity) id; find this person's latest application to it.
    const { data: a } = await db.from('opportunity_applications').select('creator_id,opp_id,created_at').eq('opp_id', id).eq('creator_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (!a || !fresh(a.created_at)) return skip('not_needed');
    const { data: o } = await db.from('opportunities').select('author_id').eq('id', a.opp_id).maybeSingle();
    if (!o) throw new HttpError(404, 'Not found');
    to = o.author_id as string; cat = 'applications'; logKind = 'application'; room = a.opp_id as string; link = `${site}/#/opportunities`;
  } else if (kind === 'review') {
    // id is the request id; find the review this person just left on it.
    const { data: v } = await db.from('creator_reviews').select('reviewer_id,reviewee_id,created_at').eq('request_id', id).eq('reviewer_id', user.id).maybeSingle();
    if (!v || !fresh(v.created_at)) return skip('not_needed');
    to = v.reviewee_id as string; cat = 'reviews'; logKind = 'review';
  } else {
    // follower: id is the followed person's id
    const { data: f } = await db.from('follows').select('follower_id,followee_id,created_at').eq('follower_id', user.id).eq('followee_id', id).maybeSingle();
    if (!f || !fresh(f.created_at)) return skip('not_needed');
    to = id; cat = 'followers'; logKind = 'follower'; room = null; link = `${site}/#/profile`; windowMin = 360;
  }
  if (to === user.id) return skip('self');

  const admin = adminClient();
  const [{ data: p }, { data: blocks }] = await Promise.all([
    admin.from('profiles').select('id,display_name,language,email_prefs').eq('id', to).maybeSingle(),
    admin.from('blocks').select('blocker_id').or(`and(blocker_id.eq.${user.id},blocked_id.eq.${to}),and(blocker_id.eq.${to},blocked_id.eq.${user.id})`),
  ]);
  if (!p) return skip('nobody');
  const prefs = (p.email_prefs ?? {}) as Record<string, unknown>;
  const wants = typeof prefs[cat] === 'boolean' ? (prefs[cat] as boolean) : DEFAULT_ON[cat];
  if (!wants) return skip('turned_off');
  if ((blocks ?? []).length > 0) return skip('not_allowed');

  const since = new Date(Date.now() - windowMin * 60_000).toISOString();
  const base = admin.from('email_log').select('id').eq('recipient_id', to).eq('kind', logKind).gte('sent_at', since);
  const { data: recent } = await (room ? base.eq('room_id', room) : base.is('room_id', null)).limit(1);
  if ((recent ?? []).length > 0) return skip('throttled');
  const { data: slot, error: slotError } = await admin.from('email_log').insert({ recipient_id: to, sender_id: null, room_id: room, kind: logKind }).select('id').single();
  if (slotError || !slot) throw new HttpError(500, 'Could not record the email');

  const email = (await admin.auth.admin.getUserById(to)).data.user?.email;
  if (!email) { await admin.from('email_log').delete().eq('id', slot.id); return skip('no_email'); }

  const fr = p.language === 'fr';
  const t = TEXT[fr ? 'fr' : 'en'][cat];
  const optOut = `${site}/api/email-optout?u=${to}&s=${optOutSignature(to)}&k=${cat}`;
  const hi = fr ? `Bonjour ${p.display_name},` : `Hi ${p.display_name},`;
  const cta = fr ? 'Ouvrir Kezzo' : 'Open Kezzo';
  const off = fr ? 'Ne plus recevoir ces courriels' : 'Stop these emails';
  const where = fr ? 'Vous pouvez choisir vos courriels dans Kezzo → Réglages.' : 'You can choose your emails in Kezzo → Settings.';
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#111">
<h1 style="font-size:22px;margin:0 0 16px">${esc(t.subject)}</h1>
<p style="font-size:16px;margin:0 0 8px">${esc(hi)}</p>
<p style="font-size:16px;line-height:1.5;margin:0">${esc(t.body)}</p>
<p style="margin:24px 0"><a href="${esc(link)}" style="background:#000;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">${esc(cta)}</a></p>
<p style="font-size:12px;color:#666;line-height:1.5"><a href="${esc(optOut)}" style="color:#666">${esc(off)}</a>. ${esc(where)}</p>
<p style="font-size:12px;color:#666">Kezzo · WeDIL Inc., Canada</p></div>`;
  const text = `${t.subject}\n\n${hi}\n${t.body}\n\n${cta}: ${link}\n\n${off}: ${optOut}\n${where}\nKezzo · WeDIL Inc., Canada`;
  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [email], subject: t.subject, html, text, headers: { 'List-Unsubscribe': `<${optOut}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }),
  });
  if (!resp.ok) {
    await admin.from('email_log').delete().eq('id', slot.id);
    console.error('Resend refused the email', resp.status, await resp.text().catch(() => ''));
    throw new HttpError(502, 'Email service refused the message');
  }
  res.status(200).json({ sent: true });
}
