# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run dev          # Start Next.js dev server
npm run build        # Production build (standalone output for Docker)
npm run lint         # Run ESLint

# Testing
npm test             # Run all tests (Vitest)
npm run test:watch   # Watch mode
npx vitest run tests/unit/services/audit.test.ts  # Run a single test file

# Database
npx prisma migrate dev    # Apply migrations in development
npx prisma generate       # Regenerate Prisma client after schema changes
npx prisma studio         # Open Prisma GUI

# Docker
docker compose up --build     # Build and start all services (app + postgres)
docker compose up db          # Start only the database
```

## Architecture

This is a B2C SaaS dashboard for marketplace sellers (Etsy, Amazon, Shopify) with SEO analysis, intelligent pricing, and competitor tracking.

**Request flow**: Next.js App Router → `src/app/api/` route handlers → `src/services/` business logic → Prisma ORM → PostgreSQL.

**Key architectural layers:**

- `src/app/api/` — REST endpoints. The `/audit` route gates advanced audits behind Stripe subscription tiers (FREE vs PRO_BASIC/PRO_ADVANCED).
- `src/services/` — All business logic lives here. `gemini.ts` drives AI audits via the Google Gemini API with Chain of Thought reasoning. `ingestion.ts` handles data pipeline from marketplace APIs/crawlers. `sync-worker.ts` syncs marketplace data.
- `src/lib/` — Thin singletons: `prisma.ts` (client), `stripe.ts`, `mailer.ts`, `env.ts` (validated env vars), `logger.ts`.
- `src/models/` — Prisma-based data model helpers.
- `prisma/schema.prisma` — Single source of truth for the data model.

**Subscription gating pattern**: Check `user.subscriptionStatus` against `SubscriptionStatus` enum (FREE | PRO_BASIC | PRO_ADVANCED) before executing paid features. Stripe webhooks at `src/app/api/webhooks/stripe/` maintain subscription state.

**AI audit pattern**: Every AI response must use Chain of Thought reasoning and return a JSON object with a `cot` field (step-by-step reasoning) plus the audit result. The `cotReasoning` field on the `Audit` model stores this.

## Testing

Tests are structured in three layers under `tests/`:
- `unit/` — Pure logic tests, no DB/network
- `integration/` — Full flow tests (alerts, audit, dashboard)
- `contract/` — API contract tests

TDD is mandatory: write failing tests first, then implement. All new services need corresponding test files.

## Key Constraints (from Project Constitution)

1. **Data-driven only**: All marketplace insights must come from empirical data (authorized crawlers or official APIs). No speculative outputs.
2. **CoT required on all AI calls**: Every AI audit must use step-by-step Chain of Thought reasoning. AI outputs must be JSON-formatted with a `cot` reasoning field.
3. **TDD non-negotiable**: Red-Green-Refactor cycle enforced. No implementation without prior test.
4. **Legal data ingestion**: Respect Etsy, Amazon, and Shopify ToS. No unauthorized scraping.
5. **Freemium model**: Core metrics free; advanced AI audits and LLM-based optimizations gated behind Stripe Pro tiers ($30–$90/mo).

## Docker Setup

The app runs with `docker compose up`. The `db` service is PostgreSQL 16 on port 5433 (mapped from 5432). The `app` service depends on `db` being healthy. Configure environment in `.env.docker` (copy from `.env.docker` and fill in real keys before running).

The Dockerfile uses multi-stage builds: deps → builder → test (runs Vitest) → build-prod → runner. The test stage runs during `docker build`, so failing tests block the build.

## Active Technologies
- Node.js 20 (Alpine base image), TypeScript / Next.js (App Router) + Docker Engine, Docker Compose V2, PostgreSQL 16 Alpine, Prisma ORM (client generation inside build), Vitest (test runner in Docker test stage) (002-dockerize-app)
- PostgreSQL 16 — containerised, port 5433 on host (002-dockerize-app)

## Recent Changes
- 002-dockerize-app: Added Node.js 20 (Alpine base image), TypeScript / Next.js (App Router) + Docker Engine, Docker Compose V2, PostgreSQL 16 Alpine, Prisma ORM (client generation inside build), Vitest (test runner in Docker test stage)
