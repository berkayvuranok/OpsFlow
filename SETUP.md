# Supabase Setup — OpsFlow Project

**Project:** OpsFlow (`gyzfirnivwoikadrhoza`)  
**Region:** eu-central-1  
**Dashboard:** https://supabase.com/dashboard/project/gyzfirnivwoikadrhoza

PeakTrack is paused. This project is dedicated to OpsPilot AI.

## Schema Status

All 8 tables created with RLS enabled:
- `profiles`, `repositories`, `generated_assets`, `deployments`
- `security_scans`, `chat_sessions`, `chat_messages`, `cost_estimates`

## Local Setup

`.env.local` is configured with Supabase URL and anon key.

Add your **database password** from:
Supabase Dashboard → Project Settings → Database → Connection string

Replace `[YOUR-DB-PASSWORD]` in `DATABASE_URL` and `DIRECT_URL`.

## GitHub OAuth Setup

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. **New OAuth App**
   - Application name: `OpsPilot AI`
   - Homepage URL: `http://localhost:3000` (or your Vercel URL)
   - Authorization callback URL: `http://localhost:3000/api/github/callback`
3. Copy Client ID and Client Secret to `.env.local`

## Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres.[ref]:[password]@aws-0-eu-west-1.pooler.supabase.com:5432/postgres
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Vercel Deployment

**Live URL:** https://opspilot-ai-delta.vercel.app

After pushing to GitHub, add env vars in [Vercel Dashboard](https://vercel.com/berkayvuranoks-projects/opspilot-ai/settings/environment-variables):

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_APP_URL` | `https://opspilot-ai-delta.vercel.app` |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |
| `DATABASE_URL` | PostgreSQL connection string |
| `GITHUB_CLIENT_ID` | GitHub OAuth client ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth secret |
| `OPENAI_API_KEY` | OpenAI API key |

Update GitHub OAuth callback URL to: `https://opspilot-ai-delta.vercel.app/api/github/callback`
