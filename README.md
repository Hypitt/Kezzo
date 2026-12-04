# Kezzo

Global digital platforms attract millions of creators from low-income countries, yet many cannot access the same monetization opportunities because of geographic restrictions. Meanwhile, community savings groups still rely heavily on paper records, which limits their ability to manage and grow their collective resources.

Kezzo is an open-source, multilingual social-business platform designed to change this. It brings together, in one place:

- **Creator marketplace:** portfolios (photos, videos, audio), service listings, and requests from customers and brands, with direct messaging to agree on the work.
- **Local commerce:** a marketplace where people sell their products and services to their own community.
- **Community savings:** digital records for village savings and loan associations (VSLAs), replacing paper registers with a clear, shared view of contributions, loans and balances.
- **Opportunities:** gigs, grants, events, polls and calls for applications, gathered where creators already are.
- **Social networking:** profiles, a feed, groups, chat, voice and video calls, and file sharing.
- **Built for real conditions:** available in English, French, Spanish, Portuguese and Hindi, and designed to work with a weak connection and limited mobile data.

Live battles, contests, live streams and a football game add engagement on top of these tools, but the purpose of the platform is economic: turning creativity, skills and connections into income.

For example, a young model and creator in Burundi can grow her community, sell her fashion products, showcase her portfolio and get hired by local brands. She can find grants and other opportunities, and follow her savings in her group's digital records, all in one place, even with a weak connection. She can take part in the digital economy without depending on follower counts or on monetization programs designed for other markets.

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
