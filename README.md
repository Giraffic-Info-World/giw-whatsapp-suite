# GIW WhatsApp Business Suite

A multi-tenant SaaS platform for businesses to manage official WhatsApp Business Platform conversations, contacts, campaigns, automation and team workflows.

**Product owner:** Giraffic Info World  
**Initial target markets:** India, UAE and global  
**Status:** Phase 0 — repository foundation

## Product principles
- Use the official Meta WhatsApp Business Platform / Cloud API.
- Enforce strict tenant isolation across every workspace-owned resource.
- Separate platform administration from customer workspace administration.
- Build API-first services with auditable operations and background processing.
- Design for responsive web use, accessibility, security and observability.

## Planned technology baseline
| Layer | Technology |
|---|---|
| Customer web app | Next.js App Router, React, TypeScript |
| Platform API | NestJS, Node.js, TypeScript |
| API contract | REST, versioned under `/api/v1` |
| Database | PostgreSQL with Prisma |
| Tenant isolation | Application authorization plus PostgreSQL Row-Level Security |
| Queue and cache | Redis with BullMQ |
| Realtime | WebSockets |
| UI | Tailwind CSS and shadcn/ui |
| Local infrastructure | Docker Compose |
| Deployment target | Hostinger VPS, Docker and Nginx |

Versions and package choices will be pinned when the application workspace is bootstrapped.

## Planned repository layout
```text
apps/web       # Next.js customer application
apps/api       # NestJS API
apps/worker    # Background jobs and webhook processing
packages/      # Shared config, contracts, UI and validation
infra/         # Docker, deployment and Nginx
docs/          # Architecture, product, security and delivery
```

## Delivery roadmap
1. Phase 0 — architecture, repository, tooling, local infrastructure and CI.
2. Phase 1 — authentication, workspaces, memberships, invitations, RBAC and platform admin.
3. Phase 2 — Meta onboarding, WABA/phone management, webhooks, messaging and shared inbox.
4. Phase 3 — templates, compliant campaigns, scheduling and reports.
5. Phase 4 — workflow and chatbot builders.
6. Phase 5 — AI assistance, knowledge base, sales pipeline and analytics.
7. Phase 6 — security hardening, performance, compliance and launch readiness.

## Getting started
The repository is being initialized. Local development instructions will be added with the first application workspace. Never commit real credentials, access tokens, private keys, customer data or production environment files.

## Meta integration note
The product must use Meta-approved WhatsApp Business Platform access and comply with current Meta policies, templates, opt-in requirements, messaging windows and applicable regional laws. Repository implementation does not itself confer Meta Tech Provider status or approval.
