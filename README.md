# Kezzo

Kezzo is an open-source, multilingual social-business platform: a creator marketplace, local commerce, community savings groups (VSLA), opportunities and social networking in one app, built to work on weak connections and limited mobile data.

**Main modules:** creator profiles and portfolios, service requests and messaging, marketplace, VSLA records, opportunities (gigs, grants, events, polls), feed, groups, chat and calls, plus live streams, battles, contests and a football game. UI languages: English, French, Spanish, Portuguese, Hindi.

## Tech stack

| Area | Technology |
| --- | --- |
| Front end | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Database, auth, storage, realtime | Supabase (PostgreSQL with row-level security, Storage, Realtime) |
| Live audio / video | LiveKit |
| Server functions | Vercel serverless functions in `api/` |
| Public media (optional) | Cloudflare R2 |
| Translation (optional) | Cloudflare Workers AI |
| Email notifications (optional) | Resend |

The browser only holds the public anon key, which is safe because row-level security protects every table. Secrets (service role key, LiveKit secret, API tokens) exist only on the server, in `api/`.

## Project structure

```
api/        Vercel serverless functions (shared helpers in api/_lib)
src/        React app: state/, lib/, components/, views/
supabase/   schema.sql (whole database) and update-N.sql files (upgrades, run in numeric order)
docs/       Manual test plan
```

## Setup

You need Node.js 20.19+, a [Supabase](https://supabase.com) project, a [LiveKit Cloud](https://livekit.io) project, and a [Vercel](https://vercel.com) account.

1. **Install**
   ```bash
   git clone https://github.com/YOUR-USER/kezzo.git
   cd kezzo
   npm install
   cp .env.example .env.local
   ```
2. **Database:** in the Supabase SQL Editor, run `supabase/schema.sql`, then every `supabase/update-N.sql` file in numeric order.
3. **Sign-in:** in Supabase, enable the Google provider (Authentication, Providers) and set the Site URL and Redirect URLs (Authentication, URL Configuration) to your local and production addresses.
4. **Environment variables:** fill in `.env.local` using `.env.example` as the guide. The same variables go in Vercel (Settings, Environment Variables). Optional features (R2, translation, email) stay off until their variables are set.
5. **Run**
   ```bash
   npm run dev     # http://localhost:3000
   npm run lint    # type check
   npm run build   # production build
   ```

Camera and microphone need HTTPS, except on `localhost`.

### Deploy

Import the repository in Vercel (Vite preset), add the environment variables, and deploy. Then open `/api/health` to check that the services are configured. The Vercel Hobby plan allows at most 12 functions in `api/`.

### Upload limits

Large files use resumable uploads. The real limit is your Supabase plan: 50 MB on the free plan (keep `VITE_MAX_UPLOAD_MB=50`). On a paid plan, raise the limit in Supabase Storage settings, then raise `VITE_MAX_UPLOAD_MB` to match.

## Security

- Never commit real keys. Only `.env.example` (placeholders) is committed; `.env` files are listed in `.gitignore`. If a secret ever leaks, rotate it immediately.
- Row-level security is enabled on every table (see `supabase/schema.sql`). Balances, votes and other sensitive changes go through `SECURITY DEFINER` SQL functions only.
- Reporting and blocking are built in; reports are stored in the `reports` table for admins.
- The Terms and Privacy texts are templates: have them reviewed by a lawyer before launch.

## License

MIT. See `LICENSE`.
