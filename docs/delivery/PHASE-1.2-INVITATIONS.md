# Phase 1.2 — Workspace invitations

## Implemented API

All routes are under `/api/v1`.

### Create invitation
`POST /workspaces/:workspaceId/invitations`

Requires a bearer access token and an active OWNER or ADMIN membership in the workspace.

Request:
```json
{ "email": "teammate@example.com", "role": "AGENT" }
```

Supported invite roles: ADMIN, MANAGER, AGENT, VIEWER. OWNER cannot be assigned through an invitation. Invitations expire after seven days. A duplicate unexpired pending invitation and an already-active member are rejected.

The response contains the invitation metadata and a one-time invitation URL. The raw token is returned only at creation; only its SHA-256 hash is stored. Configure `WEB_APP_URL` to generate an absolute frontend URL.

### List invitations
`GET /workspaces/:workspaceId/invitations`

OWNER/ADMIN only. Returns invitation metadata, inviter, status, and expiry. It never returns invitation tokens.

### Revoke invitation
`DELETE /workspaces/:workspaceId/invitations/:invitationId`

OWNER/ADMIN only. Only a pending, unexpired invitation can be revoked.

### Accept invitation
`POST /auth/accept-invitation`

Public endpoint.

For a new account:
```json
{ "token": "<invitation-token>", "password": "a-long-password", "name": "Team Member" }
```

For an existing active account, password and name may be omitted. The token must match the invited email address. Acceptance atomically claims the pending invitation, creates or reactivates the workspace membership, and issues a session. Reuse, expiry, revoked invitations, suspended users, and inactive workspaces are rejected.

## Delivery status

Email delivery is not configured. The create endpoint deliberately returns `delivery: NOT_CONFIGURED`; the caller can pass the one-time URL to a configured email provider. Do not log invitation URLs or tokens.

## Remaining production work

- Configure and test transactional email delivery and an absolute `WEB_APP_URL`.
- Add rate limiting and abuse monitoring to invitation creation and acceptance.
- Add automated integration tests for expiry, token replay, duplicate invitations, role authorization, and concurrent acceptance.
- Add audit events and notification templates.
- Run Prisma migrations against a provisioned PostgreSQL database and verify the API end-to-end.
