# OpsPilot AI

AI-powered DevOps assistant that helps developers deploy applications with enterprise-grade infrastructure.

## Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Framer Motion
- **Backend:** Next.js API Routes, Prisma ORM
- **Database:** Supabase (PostgreSQL) with Row Level Security
- **AI:** OpenAI GPT-4o-mini

## Features

| Module | Description |
|--------|-------------|
| Repository Analysis | Connect GitHub, detect frameworks, runtimes, Docker support |
| Infrastructure Generator | Dockerfile, docker-compose, K8s, Helm, Terraform, Nginx |
| CI/CD Builder | GitHub Actions, GitLab CI, Azure Pipelines, Jenkins |
| Cloud Deployment | AWS, Azure, GCP, DigitalOcean |
| Security | Trivy scan, secret detection, dependency audit, security score |
| Monitoring | Prometheus, Grafana, Loki, Tempo configs |
| AI Chat | Natural language DevOps assistant |
| Cost Dashboard | Cloud cost estimation and optimization |
| Logs | Live container, pod, and application logs |
| Analytics | DORA metrics (deployment frequency, lead time, MTTR) |
| Architecture | Mermaid infrastructure diagrams |

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill in your Supabase and OpenAI credentials. The app works in **demo mode** without Supabase configured.

### 3. Set up Supabase

Create a new Supabase project, then apply the migration:

```bash
# Using Supabase CLI
supabase db push

# Or run the SQL manually from:
# supabase/migrations/20260704100000_initial_schema.sql
```

### 4. Generate Prisma client

```bash
npx prisma generate
```

### 5. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/                    # Next.js App Router pages & API routes
│   ├── api/               # REST API endpoints
│   ├── dashboard/         # Dashboard feature pages
│   ├── login/             # Authentication
│   └── page.tsx           # Landing page
├── components/
│   ├── dashboard/         # Dashboard-specific components
│   ├── layout/            # Shell, sidebar, header
│   ├── landing/           # Marketing page
│   ├── shared/            # Reusable UI components
│   └── ui/                # shadcn/ui primitives
├── lib/                   # Utilities, Supabase, OpenAI, Prisma
├── services/              # Business logic (SOLID services)
└── types/                 # TypeScript type definitions
```

## Architecture

The codebase follows clean architecture principles:

- **Services layer** — Pure business logic, no framework dependencies
- **API routes** — Thin controllers delegating to services
- **Components** — Presentational UI with minimal logic
- **Types** — Shared domain types

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | For auth | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For auth | Supabase anon key |
| `DATABASE_URL` | For DB | PostgreSQL connection string |
| `OPENAI_API_KEY` | For AI chat | OpenAI API key |
| `GITHUB_CLIENT_ID` | Optional | GitHub OAuth app ID |

## License

Private — All rights reserved.
