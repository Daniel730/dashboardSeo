# Implementation Plan: Dockerize App

**Branch**: `002-dockerize-app` | **Date**: 2026-04-02 | **Spec**: [spec.md](spec.md)  
**Input**: Feature specification from `/specs/002-dockerize-app/spec.md`

## Summary

Containerise the Next.js SaaS dashboard and its PostgreSQL 16 database using a multi-stage Dockerfile and Docker Compose. The build pipeline enforces test execution as a mandatory gate stage — failing tests abort the build before any runner image is produced. The final runtime image is minimal (standalone Next.js output, non-root user, no source or dev dependencies). Docker Compose wires app + db with health-check dependency ordering and a named volume for data persistence.

## Technical Context

**Language/Version**: Node.js 20 (Alpine base image), TypeScript / Next.js (App Router)  
**Primary Dependencies**: Docker Engine, Docker Compose V2, PostgreSQL 16 Alpine, Prisma ORM (client generation inside build), Vitest (test runner in Docker test stage)  
**Storage**: PostgreSQL 16 — containerised, port 5433 on host  
**Testing**: Vitest — runs via `npm run test -- --run` inside the Docker `test` stage  
**Target Platform**: Linux container (Docker); developer laptop + CI/CD  
**Project Type**: DevOps / infrastructure feature (containerisation of an existing Next.js web service)  
**Performance Goals**: Stack healthy and app responding within 60 s of `docker compose up --build` on a warm cache  
**Constraints**: Runner image must not contain source code, test files, or dev dependencies; app process must run as non-root; failing tests must produce a non-zero build exit code  
**Scale/Scope**: Single developer local environment and CI pipeline; single-replica app container

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Applicable | Status | Notes |
|-----------|-----------|--------|-------|
| I. Data-Driven Insights | No | ✓ N/A | No marketplace data logic introduced |
| II. CoT AI | No | ✓ N/A | No LLM calls in this feature |
| III. TDD-Mandatory | Yes | ✓ PASS | Dockerfile `test` stage runs full Vitest suite; failing tests block the build before runner image is produced — TDD gate is enforced at build time |
| IV. PLG Architecture | No | ✓ N/A | No freemium or Stripe changes |
| V. Legal Data Ingestion | No | ✓ N/A | No data pipeline changes |
| VI. Context-Mode Efficiency | Yes | ✓ PASS | All exploratory reads in this plan use context-mode tooling; documented as requirement for implementation tasks |

**Gate result**: ✓ All applicable principles satisfied. No violations requiring justification.

## Project Structure

### Documentation (this feature)

```text
specs/002-dockerize-app/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (minimal — infrastructure feature)
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
# Infrastructure files (core deliverables)
Dockerfile                    # Multi-stage build: deps → builder → test → build-prod → runner
docker-compose.yml            # Services: app + db, health-check dependency, named volume
.env.docker                   # Runtime secrets (git-ignored, filled by developer)
.dockerignore                 # Exclude node_modules, .git, .env*, coverage, etc.

# Next.js config (must enable standalone output)
next.config.ts                # output: 'standalone' required for minimal runner image

# Application source (unchanged by this feature)
src/
├── app/
├── components/
├── lib/
└── services/

prisma/
└── schema.prisma             # Prisma generate runs inside Docker build stages

tests/
├── unit/
├── integration/
└── contract/
```

**Structure Decision**: Single-project layout. This is a pure infrastructure feature — no new `src/` files are created. All deliverables are top-level Docker/Compose configuration files and the `next.config.ts` standalone output setting.

## Complexity Tracking

> No constitution violations — section not applicable.
