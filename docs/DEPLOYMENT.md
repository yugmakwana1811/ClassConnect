# Class Connect deployment

Class Connect is a Next.js 16 application designed for Node.js 24, PostgreSQL, and private object storage. The production deployment uses Vercel in the Mumbai (`bom1`) region, Neon Postgres, and private Vercel Blob storage.

## Required environment variables

Copy `.env.example` to `.env.local` for local development. Never commit `.env.local` or paste production values into source code.

- `DATABASE_URL`: pooled PostgreSQL connection string with TLS enabled. The runtime applies a 15-second minimum connection and pool timeout for Neon cold starts, while preserving explicitly higher or unlimited values.
- `AUTH_SECRET`: required in every environment and must contain at least 32 random bytes; signs session-token hashes and authentication throttle keys. Never rely on a source-code default.
- Private `Vercel Blob` store: connect a private Blob store to the Vercel project and its production environment. Vercel supplies `BLOB_STORE_ID` and request-scoped OIDC authentication; the application uses these automatically. `BLOB_READ_WRITE_TOKEN` remains supported for local development and non-Vercel deployments, but is not required for a connected Vercel project.
- `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`: stable 32-byte base64 key shared by all production instances.
- `OPENROUTER_API_KEY`: optional server-only OpenRouter credential. The app uses deterministic, teacher-safe fallback generation when absent. The backend always requests `nvidia/nemotron-3-ultra-550b-a55b:free`; there is no model-selection environment variable or client input.

Generate each application secret locally with `openssl rand -base64 32`. Set values in `.env.local` for local development and through Vercel's encrypted environment-variable settings for deployments. Do not paste production values into source code, commit `.env` files, pass secrets on command lines, or expose them with a `NEXT_PUBLIC_` prefix. Keep only the non-secret placeholders in `.env.example`.

## Fresh environment

1. Create a PostgreSQL database and a private Blob store.
2. Connect the private Blob store to the Vercel project and configure the environment variables above. For local development, set `BLOB_READ_WRITE_TOKEN` if testing Blob uploads.
3. Install dependencies with `npm ci`.
4. Apply versioned migrations with `npm run db:deploy`.
5. Load the expo scenario with `npm run db:seed` when demo accounts and sample classroom data are required.
6. Validate with `npm run check`.
7. Deploy with `vercel --prod` or connect the GitHub repository to Vercel.

The seed is idempotent and is not required for normal user registration. Expo preview sign-in uses `teacher@classconnect` and `student@classconnect`, both with password `ClassConnect@123`. For an existing database that already has demo data, run `npm run db:seed` once against that database after deploying this change. It updates the existing demo accounts in place, preserving their linked teacher, student, and classroom data. The login handler also migrates records that still use either of the previous demo email formats when the new credentials are first used. Do not run the seed automatically on every deployment.

## Existing database baseline

The first checked-in migration is a baseline for databases that predate migration tracking. For an existing database whose schema already matches `prisma/schema.prisma`, run `npx prisma migrate resolve --applied 20260722000000_baseline` exactly once. Fresh databases should use `npm run db:deploy` normally.

## Release checks

Before production promotion:

- Run `npm run check` and `npm audit --omit=dev`.
- Run `npx prisma migrate status` against the target database.
- Confirm `/api/health` reports `database: connected`, `storage: configured`, and either `ai: configured` or the documented `ai: fallback` mode.
- Exercise teacher registration, student registration, class enrollment, assignment upload/review, result publication, and quiz authoring/attempts.
- Inspect production error logs after the deployment.

Rollback application code through Vercel deployment promotion. Database migrations require a reviewed forward-fix migration; never use destructive schema reset commands against production.
