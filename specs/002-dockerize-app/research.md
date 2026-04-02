# Research: Dockerize App

**Branch**: `002-dockerize-app` | **Date**: 2026-04-02

No NEEDS CLARIFICATION items were identified during Technical Context analysis. All decisions were derived directly from the existing `Dockerfile` and `docker-compose.yml` in the repository. This document records the rationale behind each key decision.

---

## Decision 1: Multi-stage Dockerfile (deps → builder → test → build-prod → runner)

**Decision**: Five named stages. `deps` installs npm packages. `builder` copies source. `test` runs Vitest inside Docker. `build-prod` generates Prisma client and builds Next.js. `runner` is the slim production image.

**Rationale**: Each stage has a single responsibility. Docker layer caching means `deps` is only re-run when `package-lock.json` changes. Separating `test` from `build-prod` means the test stage can fail fast without wasting time on a full production build. The `runner` stage copies only compiled output from `build-prod`, keeping the final image free of source code and dev dependencies.

**Alternatives considered**:
- Single-stage build: Rejected — packages source code, tests, and dev dependencies into the runner image, massively inflating size and attack surface.
- Two-stage (build + run): Rejected — does not gate on test results; tests would need a separate CI step.

---

## Decision 2: Next.js standalone output mode

**Decision**: `next.config.ts` must set `output: 'standalone'`. The runner stage copies `.next/standalone` and `.next/static`.

**Rationale**: Standalone output bundles only the server entry-point and its minimal dependencies using Next.js output file tracing. The result is a self-contained `server.js` that starts with `node server.js` — no `next start` or the full `node_modules` tree needed at runtime, dramatically reducing image size.

**Alternatives considered**:
- Default Next.js output with `npm start`: Rejected — requires the full `node_modules` tree in the runner, producing multi-GB images.
- Static export (`output: 'export'`): Rejected — incompatible with App Router server components, API routes, and server-side rendering used by this project.

---

## Decision 3: PostgreSQL 16 Alpine image, port 5433 on host

**Decision**: `postgres:16-alpine` mapped to host port `5433:5432`.

**Rationale**: Alpine variant keeps the database image small. Port 5433 on the host avoids collision with any locally-running PostgreSQL instance on the default port 5432, a common developer machine scenario.

**Alternatives considered**:
- `postgres:16` (Debian): Rejected — significantly larger image with no benefit for this use case.
- Port 5432 on host: Rejected — conflicts with local PostgreSQL installations common on developer machines.

---

## Decision 4: Health check dependency ordering in Docker Compose

**Decision**: The `app` service uses `depends_on: db: condition: service_healthy`. The `db` service exposes a `pg_isready` health check with `interval: 10s`, `timeout: 5s`, `retries: 5`.

**Rationale**: Without a health-check dependency, Docker Compose starts both services simultaneously. The app often crashes on startup because the database port is open but PostgreSQL is not yet accepting connections. The `service_healthy` condition ensures the app only starts once the database is genuinely ready.

**Alternatives considered**:
- `depends_on` without health check (`service_started`): Rejected — only waits for container start, not database readiness. Causes intermittent startup failures.
- Application-level retry loop: Not rejected outright, but a compose-level health check is simpler and handles the problem without app code changes.

---

## Decision 5: Non-root user (nextjs:nodejs) in runner stage

**Decision**: A dedicated system group (`nodejs`, gid 1001) and user (`nextjs`, uid 1001) are created in the runner stage. The app runs as `nextjs`.

**Rationale**: Running as root inside a container is a security risk — a container escape could grant root access on the host. Using a dedicated non-root user follows Docker security best practices and is required by many container orchestration platforms (e.g., Kubernetes `runAsNonRoot`).

**Alternatives considered**:
- Run as root (default): Rejected — violates security hardening requirements (FR-003).
- Use an existing non-root user from the base image: Rejected — `node:20-alpine` includes a `node` user but its UID may vary; explicit creation ensures deterministic UIDs for volume permission management.

---

## Decision 6: `.env.docker` for runtime secrets

**Decision**: A separate `.env.docker` file (git-ignored) supplies all secrets and environment-specific values to the `app` service via `env_file` in Compose.

**Rationale**: Separating Docker-specific configuration from `.env` (used for local dev) prevents accidental leakage of production secrets into the local dev environment. The file is explicitly excluded from version control.

**Alternatives considered**:
- Hardcode environment values in `docker-compose.yml`: Rejected — commits secrets to version control.
- Use Docker secrets (swarm mode): Rejected — overkill for a local/CI single-replica setup; introduces Swarm mode dependency.

---

## Decision 7: Named volume `postgres_data` for persistence

**Decision**: A top-level `postgres_data` named volume is mounted at `/var/lib/postgresql/data`.

**Rationale**: Named volumes are managed by Docker and persist across `docker compose down` / `up` cycles. Unlike bind mounts, they work consistently across operating systems (Windows/macOS/Linux) without file permission issues.

**Alternatives considered**:
- Bind mount to a local directory: Rejected — file permission issues on macOS/Windows WSL2; data location is not portable.
- No persistence (ephemeral): Rejected — data loss on every restart is unacceptable for development use.
