# Kezzo

Global digital platforms attract millions of creators from low-income countries, yet many cannot access the same monetization opportunities because of geographic restrictions. Meanwhile, community savings groups still rely heavily on paper records, which limits their ability to manage and grow their collective resources.

Kezzo is an open-source, multilingual social-business platform designed to change this. It brings together, in one place:

- **A creator marketplace:** portfolios (photos, videos, audio), service listings, and requests from customers and brands, with direct messaging to agree on the work.
- **Local commerce:** a marketplace where people sell their products and services to their own community.
- **Community savings:** digital records for village savings and loan associations (VSLAs), replacing paper registers with a clear, shared view of contributions, loans and balances.
- **Opportunities:** gigs, grants, events and calls for applications, gathered where creators already are.
- **Social networking:** profiles, a feed, groups, chat and file sharing, so people can grow their audience and their connections.
- **Built for real conditions:** available in several languages and designed to work with a weak connection and limited mobile data.

Live battles, contests and other community games add engagement on top of these tools, but the platform's purpose is economic: turning creativity, skills and connections into income.

For example, a young model and creator in Burundi can grow her community, sell her fashion products, showcase her portfolio and get hired by local brands. She can find grants and other opportunities, and follow her savings in her group's digital records, all in one place, even with a weak connection. She can take part in the digital economy without depending on follower counts or on monetization programs designed for other markets.

> Coins used in battles and contests are virtual points. They cannot be bought or cashed out.

## Features

- **Public landing page and members-only app.** Anyone opening the site sees a public page that explains Kezzo with **Sign up** and **Log in** buttons (English / French). Nothing else is visible without an account: feed, videos, live streams, battles, profiles and groups all need a login. This is enforced in the database too (`supabase/update-7.sql` removes read access for signed-out visitors), not only by the screens. Only the landing page and the Terms and Privacy pages are public.
- **Featured groups on the landing page.** A group owner or admin can tick *Show this group on Kezzo's public home page* in the group's admin tools (open groups only). Visitors then see its name, description, category and member count; to join they must sign up or log in, and after signing up they are taken to that group. The landing page also shows how many battles are live right now (a number only). Both come from two small database functions (`landing_groups`, `landing_stats`) that expose nothing else. If no group is featured, that section is simply not shown. A Kezzo admin can also untick any group.
- **Landing page content** lives in `src/views/Landing.tsx` (English and French text at the top).
- **Search & Feeds** is the first page right after login or sign-up. Search everyone's posts, battles and people; filter by *Everyone* or *Following*.
- **Sign in or sign up with Google or with email + password** (Supabase Auth), then a short onboarding (handle, display name, 16+ confirmation). Terms and Privacy open in a pop-up from every sign-in screen.
- **Posts**: text, photo, audio and video (video up to 30 minutes). Large files upload in resumable chunks with a progress bar, Cancel and Retry; photos are shrunk in the browser first. The file-size limit follows your Supabase plan (see *Upload limits* below). Likes, comments, edit, delete. Optional price in coins: paid files are stored in a private bucket and only owner and buyers can open them.
- **Live battles**: 2 to 5 competitors in **one shared video frame** that adapts to the number of people (video or audio), through **LiveKit**. Each competitor has a number and colour on their tile, score card and vote buttons.
  - Voting: **free like** (1 point, once per competitor per round), **2-coin vote** (2 points), **5-coin vote** (5 points).
  - Up to **3 public judges** picked by the host: each scores every competitor 0 to 10 with a comment (judges cannot compete or vote).
  - **Voting weights**: 100% public, or a custom public / judges split chosen before the battle. Public score, judges' score and final score are calculated by the database.
  - The host can **host only** or **compete**, **mute / unmute** competitors (enforced by the server), and run a **competition timer** that everyone sees in sync.
  - Payout: 20% to the host, 80% to competitors by final score. Realtime chat and an optional AI recap (Gemini).
- **Groups**: create (open or invite-only), roles (owner, admin, member), admins add members or share an invite link, members-only chat with **file sharing**, and **voice or video group calls**.
- **Status** can include a picture, shown for 24 hours.
- **Messages**: realtime direct messages, 1:1 calls, per-user message policy (everyone / followers / nobody).
- **Profiles**: edit profile, avatar, 24-hour status, follow / unfollow, block, report, wallet with history, monthly 100 coins. Sign out and Delete account sit at the bottom of Settings; deleting needs a typed confirmation.
- **English and French** UI, plus Terms and Privacy pages.
- **Safety**: Report buttons (stored in a `reports` table), blocking, content length limits, row-level security everywhere.

## Tech stack

| Area | Technology |
| --- | --- |
| Front end | React 19, TypeScript, Vite, Tailwind CSS 4, lucide-react |
| Database, auth, storage, realtime | Supabase (PostgreSQL + RLS, Google OAuth, Storage, Realtime) |
| Live audio / video | LiveKit (`livekit-client` in the browser, `livekit-server-sdk` for tokens) |
| Server functions | Vercel serverless functions in `/api` (the same handlers run in Express for local dev) |
| AI recap | Google Gemini (`@google/genai`), optional |
| Hosting / version control | Vercel / GitHub |

## How it works

```
Browser (React) ──► Supabase (auth, Postgres + RLS, storage, realtime)
      │
      └──► /api/*  (Vercel functions, hold the secrets)
             ├─ livekit-token  : checks who you are and what you may do, then signs a LiveKit token
             ├─ livekit-kick   : host removes a contender
             ├─ livekit-mute   : host mutes / unmutes a competitor (removes their microphone permission)
             └─ ai-judge       : host asks Gemini for a recap
```

- The browser only ever holds the **anon key**, which is safe because RLS protects every table.
- Coins, battles, votes and unlocks change **only** through `SECURITY DEFINER` SQL functions (`cast_vote`, `end_battle`, `unlock_post`, ...). Clients cannot write to those tables or edit their own balance.
- Secrets (`SUPABASE_SERVICE_ROLE_KEY`, `LIVEKIT_API_SECRET`, `GEMINI_API_KEY`) exist only on the server.

## Project structure

```
api/                 Vercel serverless functions (+ _lib/server.ts shared helpers)
scripts/dev-server.ts  Local dev server (Express + Vite) and self-hosted production server
supabase/schema.sql  Whole database: tables, RLS, functions, storage buckets, realtime
supabase/update-2.sql  Upgrade for an existing database: groups, judges, weights, likes, status pictures
supabase/update-3.sql  Go Live streams (solo and group), livestream chat, battle highlight clip
supabase/update-4.sql  Admin statistics: admins table, anonymous usage events, admin_stats()
supabase/update-5.sql  In-app notifications: messages, likes, new followers, live sessions
supabase/update-6.sql  Email notifications for new direct messages (opt-out switch, send log)
supabase/update-7.sql  Members-only: signed-out visitors can no longer read app data
supabase/update-8.sql  Featured groups and live counters for the public landing page
supabase/update-9.sql  Up to 10 photos per post (swipeable)
supabase/update-10.sql Events to promote and polls (also inside live streams)
supabase/update-11.sql Notifications that disappear once viewed, 30-day clean-up, follower notifications
supabase/update-12.sql At most 10 notifications per person; group messages as in-app notifications
supabase/update-13.sql Ringing calls: incoming-call screen for direct messages and groups
supabase/update-14.sql Cleanup of forgotten battles and live streams
supabase/update-15.sql Re-applies the battle functions (fixes Cancel battle after schema.sql was run again)
supabase/update-16.sql Lets profiles use Spanish, Portuguese and Hindi (run it before using the new languages)
supabase/update-17.sql Public media wall on the landing page: random public photos/videos, likes without an account, opt-out setting
supabase/update-18.sql Random order for posts on Home, Search and Media (stable while you press Load more)
supabase/update-19.sql Contests: members enter one photo or video, the audience likes and comments, live ranking, highest score wins
supabase/update-20.sql More contest options: withdraw an entry, admin sees all entries, restore and delete a contest
supabase/update-21.sql Contest entries must be new uploads made after the contest starts
supabase/update-22.sql AI translation: saved translations, subtitles (speech text) for videos and audio, a daily limit per person
supabase/update-23.sql Opportunities: scholarships, jobs, training and events shared by members, found by place
supabase/update-24.sql Admin choice of which sections show on the public landing page and on Home
supabase/update-25.sql Admin editing of the public landing page (texts, pictures, video, order of sections)
supabase/update-27.sql Admins can delete a landing-page picture without replacing it
supabase/update-28.sql Homepage texts written by an admin are translated automatically into the other languages
supabase/update-29.sql Short share links (the server finds the item from the first 10 characters of its id)
supabase/update-30.sql Share links made of words only (no numbers)
src/
  state/             Auth, i18n, toast and router providers
  lib/               Supabase client, data loaders, translations, helpers
  components/        Navbar, PostCard, ChatPanel, LiveRoom (LiveKit), ...
  views/             Search, Home, Battles, BattleRoom, Create, Media, Groups, Messages, Profile, Legal
docs/TESTING.md      Manual test plan (two accounts)
```

## Prerequisites

- Node.js 20.19+ (22 recommended) and npm
- A [Supabase](https://supabase.com) project
- A [LiveKit Cloud](https://livekit.io) project (free tier is fine)
- A Google Cloud project for OAuth credentials
- A [Vercel](https://vercel.com) account and a GitHub account
- Optional: a [Gemini API key](https://aistudio.google.com/apikey) for the AI recap

## Setup

### 1. Get the code and install

```bash
git clone https://github.com/YOUR-USER/kezzo.git
cd kezzo
npm install
cp .env.example .env.local
```

### 2. Supabase

1. Create a project. Copy **Project URL**, **anon key** and **service_role key** from *Project Settings → API*.
2. Open *SQL Editor → New query*, paste the whole of `supabase/schema.sql` and run it. Then run `supabase/update-2.sql`, `supabase/update-3.sql`, `supabase/update-4.sql`, `supabase/update-5.sql`, `supabase/update-6.sql`, `supabase/update-7.sql` and `supabase/update-8.sql` the same way. All are safe to run again. Run `update-3.sql` before deploying the matching code: battle pages ask for its new `highlight_post_id` column.
3. *Authentication → Providers → Google*: enable it and paste your Google client ID and secret (step 3 below).
4. *Authentication → URL Configuration*:
   - **Site URL**: your production URL (e.g. `https://kezzo.vercel.app`)
   - **Redirect URLs**: add `http://localhost:3000/**` and `https://YOUR-DOMAIN/**` (add your Vercel preview URL pattern too if you use previews).
5. *Project Settings → API → Realtime*: nothing to change; the schema adds the needed tables to the realtime publication.

### 3. Google OAuth

1. In Google Cloud Console → *APIs & Services → OAuth consent screen*: configure the app (name, support email).
2. *Credentials → Create credentials → OAuth client ID → Web application*.
3. **Authorized redirect URI**: `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback` (shown in the Supabase Google provider page).
4. Copy the client ID and secret into Supabase (step 2.3).

### 4. LiveKit

1. Create a project at LiveKit Cloud.
2. Copy the **WebSocket URL** (`wss://...livekit.cloud`), **API key** and **API secret** from *Settings → Keys*.

### 5. Upload limits (video size)

The app itself no longer fixes 50 MB. Large files are sent with resumable uploads, and the buckets allow up to 5 GB. The real limit is set by your **Supabase plan**:

- **Free plan**: Supabase refuses any single file over **50 MB**. Keep `VITE_MAX_UPLOAD_MB` at 50 (the default) so people get a clear message instead of a failed upload.
- **Pro plan or higher**: in Supabase open *Storage → Settings*, raise **Upload file size limit** (for example 2 GB), then set `VITE_MAX_UPLOAD_MB=2000` in Vercel and redeploy.

### 6. Environment variables

Fill in `.env.local` (see `.env.example`):

| Variable | Where used | Notes |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | browser | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | browser | anon key (safe, protected by RLS) |
| `SUPABASE_URL` | server | same project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | server | **secret**, bypasses RLS, never expose |
| `LIVEKIT_URL` | server | `wss://...` |
| `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` | server | **secret** |
| `VITE_MAX_UPLOAD_MB` | browser | optional, biggest upload in MB (default 50, see below) |
| `GEMINI_API_KEY` | server | optional |

### 7. Run locally

```bash
npm run dev      # http://localhost:3000 (Vite + the /api functions)
npm run lint     # TypeScript checks
npm run build    # production build into dist/
```

Camera and microphone need HTTPS, except on `localhost`, where they work.

## Deploy to Vercel

1. Push the repo to GitHub (below).
2. In Vercel: **Add New → Project**, import the repo. Framework preset **Vite** (detected from `vercel.json`).
3. *Settings → Environment Variables*: add every variable from the table above for **Production** (and Preview if wanted).
4. Deploy. Then set the production URL as Supabase **Site URL** and add it to the **Redirect URLs** (step 2.4).
5. Check `https://YOUR-DOMAIN/api/health`: it should report `supabase`, `livekit` (and `gemini`) as `true`.

Self-hosting instead of Vercel: `npm run build && npm run start` serves `dist/` and the API on `PORT` (default 3000).

## Upload to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USER/kezzo.git
git push -u origin main
```

Before pushing, run `git status` and confirm **no `.env` or `.env.local` file is listed** (they are in `.gitignore`). Only `.env.example` (placeholders) is committed. After your first `npm install`, commit `package-lock.json` too. A CI workflow (`.github/workflows/ci.yml`) runs lint and build on every push.

## Security notes

- Never commit real keys. If a secret ever leaks, rotate it in Supabase / LiveKit / Google immediately.
- RLS is enabled on every table; see `supabase/schema.sql` for each policy.
- Paid media lives in the private `media-paid` bucket; storage policies allow only the owner and users who unlocked the post.
- The keyword filter in `src/lib/moderation.ts` is minimal and bypassable. The real tools are Report and Block. Reports land in the `reports` table: review them in the Supabase dashboard, and have a moderation process before a public launch.
- Hardening ideas for production: a Content-Security-Policy header, rate limiting on `/api/*` (for example Vercel Firewall), CAPTCHA on sign-up, and an admin view for reports.
- The Terms and Privacy text is a template. Have a lawyer review it, especially for GDPR / Quebec Law 25 and for any plan to make coins redeemable for money (that would change legal requirements, including gambling rules).

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Kezzo is not configured yet" screen | Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, restart `npm run dev` |
| Google sign-in returns to the site but you are not signed in | Check the Redirect URLs in Supabase and the Google redirect URI |
| "Enter live room" says LiveKit is not configured | Set the three `LIVEKIT_*` server variables |
| Camera / mic blocked | Allow access in the browser's site settings; HTTPS is required outside localhost |
| Camera or mic "in use" | Close other apps or tabs that use the camera, then press the camera button again |
| No sound in a live room | Press **Tap to turn on sound** (browsers block sound until you tap) |
| Upload fails on a big file | You are over the Supabase plan limit; see *Upload limits* |
| Votes or unlocks say "not authenticated" | Finish onboarding so your profile row exists |
| AI recap says not configured | Set `GEMINI_API_KEY` (optional feature) |

## License

MIT. See `LICENSE`.

## Performance notes

- Every page is a separate chunk (`React.lazy`); the video-call library (`livekit-client`) and the resumable-upload library (`tus-js-client`) load only when someone joins a room or uploads a big file.
- `vercel.json` caches hashed files in `/assets` for a year and icons for a week; `index.html` is always revalidated.
- Feed videos and audio use `preload="none"`, images are lazy and decoded off the main thread, photos are shrunk in the browser before upload, and the Google Fonts stylesheet no longer blocks the first paint.
- The Search page requests the first page of results once (it used to request it twice for signed-in users) and loads the "people you follow" list only on the Following tab.

## Notifications

A bell in the top bar (signed-in only) shows a red counter and a list of: new messages (several from one person are grouped with a counter), likes on your posts, new followers, and people you follow going live (Go Live streams and battles). New ones also appear as a short pop-up while the app is open. Clicking one opens the relevant page and marks it read; opening a conversation clears its message notification. They are created by database triggers (`update-5.sql`), never by the browser, skip people who blocked each other, never contain message text, and are cleared after about 60 days. Not included: push notifications when the app is closed (this is in-app only).

## Email notifications for new messages

When you receive a direct message, or a message in one of your groups, you can get a short email: "You have a new message" with an **Open Kezzo** button. It is deliberately generic: it never contains the sender's name, the group's name or the message text, so nothing private passes through email. It is sent at most once every 30 minutes per conversation (or per group), skipped when the two people blocked each other, and sent through Resend by `api/notify-message.ts`, which the sender's browser calls right after the message is saved. Battle chat and livestream chat do not send emails. A group email goes to at most 100 members per message.

**Opting out:** every person can untick **Email me about new direct and group messages** in their profile settings (on by default). Every email also has a "Stop these emails" link (and the one-click unsubscribe button some mail apps show) that works without signing in: `api/email-optout.ts` checks a signed link, so nobody can switch off another person's emails.

Setup: run `supabase/update-6.sql`, then add three variables in Vercel → Settings → Environment Variables and redeploy: `RESEND_API_KEY` (your Resend API key), `EMAIL_FROM` (for example `Kezzo <no-reply@kezzo.live>`, on a domain verified in Resend) and optionally `SITE_URL` (for example `https://www.kezzo.live`). Without the first two, the feature quietly does nothing.

## Admin statistics

`#/admin` shows visitors, page views, visits, sign-ins, new accounts, active members, bounce rate, pages per visit, busy hours, top pages, referrers, countries, devices, browsers, languages, platform activity (posts, battles, votes, streams, messages), page load time and JavaScript errors, for the last 7, 30 or 90 days with a comparison to the period before.

- **Who can open it:** only accounts listed in the `admins` table. Nobody can read or change that table from the app. After running `update-4.sql`, add yourself in the SQL Editor: `insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';`. An **Admin** button then appears next to Sign out on your own profile page.
- **How visits are counted:** the browser sends small events to `api/track.ts`, which stores them with the service-role key (the table has no public access). Stored: a random visitor id, page pattern such as `/battles/:id`, referring site, country (from the hosting platform header), device, browser, language, load time, sign-in events, a few error messages. Not stored: IP address, full user agent, real ids in addresses. Nothing is sent when the browser has Do Not Track or Global Privacy Control on. Events older than 13 months are deleted automatically.
- **Numbers are approximate:** one person on two devices counts as two visitors, and ad blockers can hide visits. Visitors "active in the last 30 minutes" are page views in that window.

## Go Live, recording and highlights

- **Go Live** (`#/live`): anyone signed in can start a solo or group livestream without a battle. In a group stream viewers request a spot and the host approves them; approval takes effect inside the running LiveKit room (`api/livekit-live.ts`), nobody has to reconnect. The host can remove a guest at any time and end the stream for everyone.
- **Recording** is optional and runs only in the host's browser (`src/lib/recorder.ts`). It draws the stage into a 960 px canvas at 20 fps, mixes everyone's audio, and saves 5-second pieces to IndexedDB, so it adds no load for viewers and survives a reload. When the battle ends the file downloads automatically, and stays available on the battle page until deleted. For server-side recording of every battle, LiveKit Egress is the alternative; it needs a storage bucket and paid minutes.
- **Highlight clip**: after the battle the host uploads a video of up to 90 seconds, or picks a recording. A longer video can be trimmed in the browser (the clip is re-recorded at normal speed, so 90 seconds takes about 90 seconds). "Suggest the best moment" picks the 90 seconds with the most coin votes, judge scores and chat. The clip appears on the ended battle and in the feed.

## Cloudflare R2 for public media (optional)
Set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` and `VITE_R2_PUBLIC_URL` in Vercel and redeploy. New public photos, videos and avatars are then stored in R2 (no download fees); files named `<user id>/r-…` are R2 files. Paid media and chat files stay in Supabase. Without these variables nothing changes.


## AI translation (Cloudflare Workers AI)

Posts, comments and what is said in free videos and audio posts are shown in the language each person chose (English, Français, Español, Português, हिन्दी).

- Text posts and comments are translated automatically when they are in another language; a line under the text offers "Show original" and "Stop auto-translating".
- When someone uploads a free video or audio post, the speech is turned into text in their browser and saved. Viewers get subtitles (CC) in their language and a Listen button that reads the translation aloud with the device's own voice (free). Authors can add subtitles to older posts with "Add subtitles".
- Every translation is saved once per language, and each person has a daily limit, so the cost stays small. Cloudflare Workers AI has a free daily allowance (10,000 "neurons"; about 3 hours of speech or a very large amount of text).
- Setup: run `supabase/update-22.sql`; in Cloudflare open AI > Workers AI > "Use REST API" > Create a Workers AI API Token; in Vercel add `CF_AI_TOKEN` (and `CF_ACCOUNT_ID` if you do not already have `R2_ACCOUNT_ID`), then redeploy.
- Paid videos and audio are never transcribed or translated.


## Opportunities

A page (Opportunities in the menu) where signed-in members share scholarships, jobs, training and events, and find the ones near them.

- Each post has a type, title, organization, details, a country and city (or "Online / anywhere"), an optional deadline, apply link and contact. Posts after their deadline disappear from the list.
- People save their country and city once (on their device); "Near me" shows their city first, then their country, then online ones. Filters: type, Near me / Online / Everywhere, and a title search.
- Anyone signed in can post (5 per day). Authors edit or delete their own posts. Everyone can Share or Report a post; admins see a Hide button (hidden posts are listed at the bottom for admins, with Show again).
- Texts are translated into the viewer's language by the AI translation feature when it is set up.
- The page reminds people never to pay to apply.


## Choosing home page sections (admin)

On the Admin page, "Home page sections" lists the sections of the public landing page (tagline strip, contest box, community photos and videos, groups, five things, solo/group/battle, participation, final sign-up call) and of Home after sign-in (contest box, statuses, live now, latest posts). Untick a section and press Save: it disappears for everyone. The top banner and photo of the landing page always stay. Everything is shown until an admin changes it.
