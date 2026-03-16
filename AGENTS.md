## Cursor Cloud specific instructions

Full-stack marketplace app (Backend + Frontend) with an `my-agent-kit/` docs tree.

### Services

| Service | Directory | Port | Start command |
|---------|-----------|------|---------------|
| PostgreSQL 16 | Docker via `Backend/docker-compose.yml` | 5433 | `cd Backend && docker compose up -d` |
| Redis 7 | Docker via `Backend/docker-compose.yml` | 6379 | (started with Postgres above) |
| Backend (NestJS) | `Backend/` | 3001 | `cd Backend && npm run start:dev` |
| Frontend (Next.js 16) | `Frontend/` | 3000 | `cd Frontend && npm run dev` |

### Gotchas

- **DATABASE_URL env override**: The shell may have a `DATABASE_URL` env var (port 5432, wrong password) that overrides `.env`. Run `unset DATABASE_URL` before Prisma commands or `npm run start:dev` so the `.env` value (port 5433) is used.
- **REDIS_PASSWORD**: The shell has a `REDIS_PASSWORD` env var that Docker Compose picks up. The `Backend/.env` must match this value (check `echo $REDIS_PASSWORD`).
- **Docker permissions**: After starting `dockerd`, run `sudo chmod 666 /var/run/docker.sock` to allow non-root Docker access.
- **Frontend lint**: `npm run lint` in Frontend exits 1 due to pre-existing errors (687 errors, mostly `@typescript-eslint` rules). This is the repo's current state — not caused by your changes.

### Common commands

See `README.md` for the full reference. Key development commands:
- Backend lint: `cd Backend && npm run lint:check`
- Backend tests: `cd Backend && npm run test`
- Backend typecheck: `cd Backend && npm run typecheck`
- Frontend typecheck: `cd Frontend && npm run typecheck`
- Prisma generate: `cd Backend && npx prisma generate`
- Health check: `curl http://localhost:${PORT:-3001}/api/v1/health`

### Agent Kit docs

`my-agent-kit/` is a documentation-only subtree (Markdown skill files, UI theme guides, templates). No build or test needed for those files.
