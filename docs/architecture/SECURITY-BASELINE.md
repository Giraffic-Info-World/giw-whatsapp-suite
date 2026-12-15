# Security Baseline

This is the minimum design baseline, not a certification or completed security audit.

## Tenant isolation
- Every tenant-owned record carries a workspace identifier directly or through a verified parent relation.
- Derive workspace access from authenticated membership; never trust a browser-supplied workspace ID alone.
- Enforce authorization in the service layer and PostgreSQL Row-Level Security.
- Use a non-owner, non-superuser database role for application queries so RLS is enforced.
- Test that one workspace cannot read, update or delete another workspace's records.

## Identity and sessions
- Store password hashes only; never log credentials or tokens.
- Use short-lived access sessions and rotated refresh/session identifiers.
- Use HTTP-only, Secure (production), SameSite cookies for browser authentication.
- Protect state-changing cookie-authenticated requests against CSRF.
- Rate-limit login, signup, password reset, verification and invitation flows.

## Secrets and integrations
- Keep secrets in deployment secret storage, not source control.
- Encrypt long-lived integration credentials at rest with key rotation.
- Verify Meta webhook signatures before processing events.
- Make webhook processing idempotent and resilient to retries and out-of-order delivery.
- Redact tokens, message content and personal data from routine logs.

## Operational controls
- Record security-sensitive events in an append-only audit trail.
- Apply least privilege to application, database and deployment credentials.
- Back up databases and periodically test restoration.
- Patch dependencies and base images; scan dependencies in CI.
- Define retention and deletion policies for personal data and message content.

## Release gate
Do not launch with failing tenant-isolation tests, production secrets in source control, disabled webhook verification, untested backups or unresolved critical/high security findings.
