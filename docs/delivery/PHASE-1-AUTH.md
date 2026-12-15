# Phase 1 — Authentication and Workspace Foundation

## Implemented in this milestone
- Email/password registration with bcrypt password hashing (12 rounds).
- Registration creates the first workspace and assigns OWNER membership.
- Email/password login with generic invalid-credential responses.
- Short-lived signed access tokens (15 minutes).
- Opaque refresh tokens stored only as SHA-256 hashes.
- Refresh-token rotation with one-time use enforcement.
- Logout revokes the current session; API guard checks session revocation on protected requests.
- Authenticated profile endpoint.
- Authenticated workspace listing limited to the user's active memberships.
- Workspace member directory restricted to OWNER and ADMIN roles.

## API routes
- POST /api/v1/auth/register
- POST /api/v1/auth/login
- POST /api/v1/auth/refresh
- POST /api/v1/auth/logout (Bearer access token)
- GET /api/v1/auth/me (Bearer access token)
- GET /api/v1/workspaces (Bearer access token)
- GET /api/v1/workspaces/:workspaceId/members (OWNER or ADMIN membership)

## Security notes and remaining work
- Configure a unique random AUTH_SESSION_SECRET (at least 32 random bytes) outside source control.
- Enforce HTTPS in every non-local environment.
- Add rate limiting and abuse monitoring to registration, login, and refresh routes.
- Add email verification, password reset, MFA, session listing/revocation, and invitation acceptance.
- Add automated unit/integration tests, including concurrent refresh-token replay tests.
- Add PostgreSQL RLS and verify tenant access using a non-owner database role before production.
- Do not store access or refresh tokens in browser localStorage; use a server-side/BFF or secure HttpOnly cookie strategy in the production web client.
- The source has been committed but not yet installed, compiled, migrated, or runtime-tested in a Node environment.
