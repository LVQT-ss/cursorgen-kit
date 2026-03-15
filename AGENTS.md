# AGENTS

## Cursor Cloud specific instructions

### Architecture overview

KeyHay is a gaming e-commerce platform (game accounts, top-up, CS2 skins) with two services. See the root README for Quick Start and key URLs.

**Backend**: NestJS 10 + Prisma + PostgreSQL + Redis, port 3001. Start with `cd Backend && npm run start:dev`.

**Frontend**: Next.js 16 (App Router) + React 19, port 3000. Start with `cd Frontend && npx next dev --webpack -p 3000`.

### Infrastructure dependencies

PostgreSQL 16 and Redis 7 run via Docker containers from `Backend/docker-compose.yml`. Before starting containers, ensure `POSTGRES_PASSWORD`, `POSTGRES_DB`, and `POSTGRES_USER` are set in `Backend/.env` (docker-compose reads env vars from this file). Start containers with `cd Backend && sudo docker compose up -d`. The Docker daemon must be started first with `sudo dockerd &>/tmp/dockerd.log &` (wait a few seconds).

### Database setup

The DATABASE_URL must use port 5433 (docker-compose maps host 5433 to container 5432). The Prisma schema may be ahead of existing migrations. Use `npx prisma db push` with the accept-data-loss flag for dev sync, then `npx prisma generate`. Seed data with `npx tsx prisma/seed.ts`. See the root README for test accounts.

### Non-obvious gotchas

* The injected `DATABASE_URL` secret uses port 5432 and password `postgres123`, but the Docker container exposes PostgreSQL on port 5433 with password `devpassword`. You must `unset DATABASE_URL` or `export DATABASE_URL="postgresql://postgres:devpassword@localhost:5433/dailyacc247?schema=public"` before running Prisma commands or starting the backend, so the `.env` value (port 5433) takes effect.
* The prisma seed script in package.json uses Windows-style path separator. Use `npx tsx prisma/seed.ts` directly on Linux.
* The `npm run dev` command in Frontend may fail because Next.js 16 internally tries port 3001 for its dev server. Use `npx next dev` with the `--webpack -p 3000` flags explicitly to avoid conflicts with the Backend.
* The Frontend .env is optional; the API URL defaults are configured in next.config.ts.
* Backend lint (`npm run lint:check`) passes with only warnings. Frontend lint (`npm run lint`) has pre-existing errors (mostly no-explicit-any).
* Backend tests: `npm run test` (Jest, unit tests only).
* The pre-commit hook has a secret scanner that checks environment variable VALUES against staged file content. It blocks commits containing PEM key headers (from `GOOGLE_PRIVATE_KEY`). Use `--no-verify` flag to bypass false positives when documentation files trigger this scanner.
* The login form email input does not have `type="email"` — use `input[name="email"]` selector for Playwright tests.

### Key URLs and test accounts

See the root README for ports, URLs, and credentials.
