# Database Baseline

The initial PostgreSQL schema lives at `apps/api/prisma/schema.prisma`.

## Initial entities
- User: global identity and authentication profile.
- Workspace: tenant/business account.
- Membership: user-to-workspace relationship and workspace role.
- Invitation: expiring, hashed invitation token and assigned role.
- AuditLog: workspace-scoped activity record.

## Tenant isolation requirements
- Every tenant-owned business record must include a `workspaceId`.
- Every API query must derive accessible workspace IDs from the authenticated user's memberships; never trust a client-supplied workspace ID alone.
- Use a non-owner PostgreSQL application role for runtime queries.
- Add and test PostgreSQL Row-Level Security policies before production use.
- Do not store raw invitation tokens; persist only a cryptographic hash.
- Keep global platform administration separate from tenant workspace roles.

## Commands
Run from the repository root:
- `pnpm --filter @giw/api db:generate`
- `pnpm --filter @giw/api db:migrate`

The first migration and generated Prisma client must be created and validated in a local Node.js environment. This repository commit does not claim that a database migration has already run.
