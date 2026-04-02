# Feature Specification: Dockerize App

**Feature Branch**: `002-dockerize-app`  
**Created**: 2026-04-02  
**Status**: Draft  
**Input**: User description: "Dockerize the Next.js app with multi-stage builds and PostgreSQL via Docker Compose"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Developer starts the full stack with one command (Priority: P1)

A developer clones the repository, copies `.env.docker`, fills in secrets, and runs a single command to bring up the entire application stack (app + database) in production-like mode, ready to use in the browser.

**Why this priority**: This is the primary goal of the feature — eliminate manual setup friction and make the project runnable on any machine with Docker installed.

**Independent Test**: Run `docker compose up --build` on a clean checkout with a valid `.env.docker` and verify the app responds on port 3000 with a healthy database.

**Acceptance Scenarios**:

1. **Given** a clean machine with Docker installed and a valid `.env.docker`, **When** the developer runs `docker compose up --build`, **Then** the app is accessible at `http://localhost:3000` and the database is ready within 60 seconds.
2. **Given** the stack is running, **When** the database is not yet ready, **Then** the app container waits for the database health check to pass before starting.
3. **Given** the stack is running, **When** the developer stops it and restarts, **Then** persisted data in the database volume is retained.

---

### User Story 2 - Tests run automatically during the image build (Priority: P2)

When building the Docker image, the test suite runs as a mandatory stage. A build with failing tests cannot produce a runnable image, ensuring broken code never reaches any environment.

**Why this priority**: Keeps the CI gate inside the build artifact itself — no separate test step needed in CI to prevent deploying broken code.

**Independent Test**: Introduce a deliberately failing test, run `docker compose build`, and confirm the build exits with a non-zero code before producing the runner image.

**Acceptance Scenarios**:

1. **Given** all tests pass, **When** `docker build` is executed, **Then** the build completes successfully and the runner image is produced.
2. **Given** one or more tests fail, **When** `docker build` is executed, **Then** the build fails at the test stage and no runner image is created.

---

### User Story 3 - Start only the database for local development (Priority: P3)

A developer who wants to run the Next.js app locally (with `npm run dev`) but needs a real database can start only the `db` service, leaving the app container out.

**Why this priority**: Supports the most common day-to-day development workflow without requiring the full Docker stack.

**Independent Test**: Run `docker compose up db` and confirm PostgreSQL is reachable on port 5433 from the host while no app container is started.

**Acceptance Scenarios**:

1. **Given** Docker is running, **When** the developer runs `docker compose up db`, **Then** PostgreSQL is available on `localhost:5433` and the app container is not started.
2. **Given** the database is running via Docker, **When** the local Next.js dev server connects using the Docker database URL, **Then** it connects successfully.

---

### Edge Cases

- What happens when environment variables in `.env.docker` are missing or empty?
- How does the system handle a database that never becomes healthy (timeout/retry exhaustion)?
- What happens if port 3000 or 5433 is already in use on the host?
- How are database schema migrations applied when the container starts fresh with an empty volume?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The build system MUST use multi-stage Docker builds with distinct stages for dependency installation, testing, production build, and the final runtime image.
- **FR-002**: The test stage MUST run the full test suite during `docker build`; a failing test MUST abort the build before producing the runner image.
- **FR-003**: The runner image MUST run as a non-root system user for security hardening.
- **FR-004**: The runner image MUST contain only the artifacts needed at runtime (no source code, dev dependencies, or build tools).
- **FR-005**: Docker Compose MUST define an `app` service and a `db` service (PostgreSQL 16).
- **FR-006**: The `app` service MUST only start after the `db` service passes its health check.
- **FR-007**: The database MUST persist data across container restarts via a named Docker volume.
- **FR-008**: All secrets and environment-specific values MUST be supplied through `.env.docker` and not hard-coded in the image.
- **FR-009**: The database MUST be reachable on host port `5433` to avoid conflicts with local PostgreSQL installations on the default port.
- **FR-010**: The app MUST be reachable on host port `3000`.
- **FR-011**: The `db` service MUST expose a health check so dependent services can wait reliably.
- **FR-012**: Developers MUST be able to start only the `db` service independently for local development.

### Key Entities

- **Docker Image**: The production-ready artifact built from the multi-stage Dockerfile; contains the compiled Next.js standalone server and static assets only.
- **Docker Compose Stack**: The set of services (`app`, `db`) and their wiring (networking, volumes, health checks, dependencies) defined in `docker-compose.yml`.
- **Environment Configuration**: The `.env.docker` file that supplies all runtime secrets and connection strings to the app container at startup.
- **Database Volume**: The named Docker volume (`postgres_data`) that persists PostgreSQL data across container lifecycle events.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A developer with Docker installed can go from a clean checkout to a running full stack in under 5 minutes by following the documented steps.
- **SC-002**: The final runner image contains no source files, test files, or development dependencies, keeping image size minimal compared to a naive single-stage build.
- **SC-003**: A build with any failing test exits with a non-zero code 100% of the time, with no runner image produced.
- **SC-004**: The app container starts successfully every time the database health check passes, without manual intervention.
- **SC-005**: Database data is retained across `docker compose down` / `docker compose up` cycles via volume persistence.

## Assumptions

- Docker Engine and Docker Compose V2 are installed on the developer's machine.
- The developer provides valid API keys and secrets in `.env.docker` before running the stack.
- Database schema migrations are applied separately (e.g., `npx prisma migrate deploy`) after the stack is up; the Compose setup does not auto-migrate on startup.
- The `.env.docker` file is git-ignored and never committed; documentation or an example file guides developers in creating it.
- The Next.js app is configured for standalone output mode, enabling a minimal production image.
- No reverse proxy (nginx/Traefik) is in scope for this feature; the app is accessed directly on port 3000.
- The Prisma client is generated inside the Docker build stages that require it (test and production build stages).
