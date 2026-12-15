# Phase 1 — Core SaaS Foundation

## Objective
Deliver a secure foundation on which customer workspaces and GIW platform operations can safely use the product.

## In scope

### Authentication
- Signup, login, email verification, password reset and logout.
- Secure session lifecycle, refresh and revocation.
- Rate limiting and audit events for sensitive authentication actions.

### Workspace and tenancy
- Create workspace and select active workspace.
- Workspace profile and lifecycle status.
- Membership model with explicit workspace context.
- Enforce tenant ownership on every workspace-scoped API operation.
- PostgreSQL Row-Level Security policies tested with a non-owner application DB role.

### Team and permissions
- Invite member by email; support expiry, acceptance and revocation.
- Roles: Owner, Admin, Manager and Agent, with centrally defined permissions.
- Prevent privilege escalation and unsafe removal of the final Owner.

### GIW platform administration
- Platform admin authorization separate from workspace roles.
- Workspace and user directories with account status.
- Audit trail for privileged platform actions.

## Out of scope
WhatsApp message sending, Meta Embedded Signup, WABA connection, campaigns, template submission, chatbot execution and paid subscription collection. Billing entities and entitlements may be prepared only as foundations.

## Engineering controls
- DTO/schema validation at API boundaries.
- Modern password hashing; never log credentials or tokens.
- Secure HTTP-only SameSite cookies and appropriate CSRF protection.
- Production CORS allowlist and authentication/invitation rate limits.
- Structured logs with secrets and personal data redacted.
- Migrations, reproducible seed data and unit/integration tests.
- Automated cross-tenant authorization tests.

## Acceptance criteria
1. A user can register, verify email and create a workspace.
2. An Owner can invite a teammate and assign an allowed role.
3. An invited teammate can access only the invited workspace.
4. Cross-tenant reads and writes are denied, including direct API attempts.
5. Workspace roles cannot grant platform-admin privileges.
6. Privileged platform actions are auditable.
7. Migrations and tests run from a clean CI environment.
8. No real secrets or production customer data are committed.
