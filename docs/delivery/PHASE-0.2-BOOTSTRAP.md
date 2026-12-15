# Phase 0.2 — Application Bootstrap

## Added
- pnpm workspace and Turborepo task orchestration
- Next.js App Router customer application at `apps/web`
- NestJS API application at `apps/api`
- API global prefix: `/api/v1`
- Health endpoint: `GET /api/v1/health`
- Shared strict TypeScript baseline
- Prettier configuration
- GitHub Actions CI workflow

## Local setup
1. Install Node.js 22 LTS and pnpm 10.
2. Copy `.env.example` to `.env` and set local credentials.
3. Run `docker compose up -d` for PostgreSQL and Redis.
4. Run `pnpm install`.
5. Run `pnpm dev`.

## Local URLs
- Web: http://localhost:3000
- API health: http://localhost:4000/api/v1/health

## Validation status
The source files have been committed. A clean install, lockfile generation, build, and runtime smoke test must still be run in a Node.js environment before this bootstrap is considered verified.

## Next
Phase 0.3: Prisma setup, PostgreSQL schema baseline, migration workflow, and database connectivity.
