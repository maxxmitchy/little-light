# Little Light

A parent-controlled, voice-first learning and storytelling companion for children aged 2–6.

## Technology

- React 19, Vite, TypeScript, Tailwind
- Express and WebSockets
- Firebase Authentication
- PostgreSQL and Drizzle ORM
- Gemini Live adapter currently retained for development with synthetic data only

## Important production restriction

**Production startup remains gated pending provider eligibility confirmation.** The current code sends runtime requests to Gemini from the backend as part of a child-directed application. Google's published terms apply to use of the service as part of an application, not only to direct browser-to-Gemini calls. Parental controls and prompts are important safeguards but do not, by themselves, amend provider terms. Obtain written confirmation or a contractually approved route before processing real child data.

Do not send real child names, audio, transcripts, family details, or other personal data to Gemini. Do not remove the production startup guard until a provider with written child-directed-use eligibility, required retention approvals, and Nigerian privacy review is selected and implemented.

Roadmap and current progress: `docs/ROADMAP.md`.

See:
- `docs/AI_PROVIDER_ELIGIBILITY.md`
- `docs/PRODUCTION_READINESS_AUDIT.md`
- `docs/DEPLOYMENT_ARCHITECTURE.md`

## Local development

1. Install Node.js 22.
2. Copy `.env.example` to `.env`.
3. Configure a development PostgreSQL database and synthetic test data.
4. Set `NODE_ENV=development`, `DATABASE_URL`, and a development-only `GEMINI_API_KEY`.
5. Install dependencies with `npm install`.
6. Apply database migrations: `npm run db:migrate`.
7. Start the app: `npm run dev`.

Use fabricated child names and synthetic conversations only.

## Quality commands

- `npm run typecheck` — TypeScript validation.
- `npm test` — Node test runner for unit tests.
- `npm run build` — production frontend build.
- `npm run db:migrate` — apply ordered SQL migrations.
- `npm run ops:maintenance` — expire conversation summaries, close stale sessions, preserve and expire voice usage records, delete expired rate-limit buckets, and retry pending parent account deletions. Schedule this as a Cloud Run Job or equivalent; it is not automatically scheduled by the web server.

## Database migrations

Migrations are in `migrations/` and are applied transactionally by `src/db/migrate.ts`. Run migrations as a controlled release step before routing traffic to a new revision. Do not rely on automatic schema push in production.

Current schema version: `0009_voice_usage_ledger.sql`.

The readiness endpoint `/api/ready` returns 503 until the database is reachable and the latest required migration is present.

## Production deployment

The current recommended hosting candidate is Cloud Run plus Cloud SQL for PostgreSQL in `africa-south1` (Johannesburg), with Secret Manager, Firebase Authentication, and a scheduled maintenance job. See the deployment architecture document for cost and region considerations.

Do not deploy the current Gemini voice adapter for real child sessions. Production startup will fail deliberately until the provider decision and safety approval gates are complete.
