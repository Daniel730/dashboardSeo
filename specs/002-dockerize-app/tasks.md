# Tasks: Dockerize App

**Input**: Design documents from `/specs/002-dockerize-app/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, quickstart.md ✓

**Note**: This is a pure infrastructure feature. No new business logic is introduced. Tasks are verification, creation, and end-to-end validation steps. TDD is satisfied by the existing Vitest test suite running inside the Docker `test` stage.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Ensure all supporting configuration files exist and are correct before validating the Docker stages.

- [X] T001 Verify `.gitignore` includes `.env.docker` and `.env*.local` — open `.gitignore` and confirm both patterns are present; add if missing
- [X] T002 Create `.dockerignore` at repository root with patterns: `node_modules/`, `.git/`, `.env*`, `coverage/`, `*.log`, `.next/`, `specs/`, `tests/`, `.vscode/`, `.specify/`
- [X] T003 Verify `next.config.ts` (or `next.config.js`) has `output: 'standalone'` set — open the file and confirm; add the option if missing so the `build-prod` Docker stage produces a standalone server bundle

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Verify the core Dockerfile stages and Compose wiring that all three user stories depend on.

**⚠️ CRITICAL**: No user story validation can begin until this phase is complete.

- [X] T004 Verify `Dockerfile` `deps` stage: confirm it runs `npm ci --legacy-peer-deps` from `package.json` + `package-lock.json` on the `node:20-alpine` base image
- [X] T005 [P] Verify `Dockerfile` `builder` stage: confirm it copies `--from=deps` `node_modules` then copies the full source with `COPY . .`
- [X] T006 [P] Verify `Dockerfile` `test` stage: confirm it derives `FROM builder AS test`, runs `npx prisma generate`, then runs `npm run test -- --run`; failing tests must abort the build
- [X] T007 [P] Verify `Dockerfile` `build-prod` stage: confirm it derives `FROM builder AS build-prod`, runs `npx prisma generate`, sets `NEXT_TELEMETRY_DISABLED 1`, and runs `npm run build`
- [X] T008 Verify `Dockerfile` `runner` stage: confirm it derives `FROM base AS runner`, sets `NODE_ENV production`, creates `nodejs` group (gid 1001) and `nextjs` user (uid 1001), copies `public/` and `.next/standalone` and `.next/static` from `build-prod`, sets `USER nextjs`, exposes port 3000, and runs `node server.js`
- [X] T009 [P] Verify `docker-compose.yml` `db` service: confirm image `postgres:16-alpine`, `restart: always`, env vars with defaults (`${POSTGRES_USER:-postgres}` etc.), named volume mount at `/var/lib/postgresql/data`, port `5433:5432`, and `pg_isready` health check (`interval: 10s`, `timeout: 5s`, `retries: 5`)
- [X] T010 [P] Verify `docker-compose.yml` named volume `postgres_data` is declared at the top-level `volumes:` key
- [X] T011 Verify `.env.docker` contains all required keys: `DATABASE_URL` (must use hostname `db` and port `5432`), `GEMINI_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`

**Checkpoint**: Foundation verified — all three user story validations can now proceed.

---

## Phase 3: User Story 1 — Full Stack With One Command (Priority: P1) 🎯 MVP

**Goal**: `docker compose up --build` on a clean checkout brings up app + db; app is reachable at `http://localhost:3000` within 60 s.

**Independent Test**: Run `docker compose up --build`, wait for healthy status, open `http://localhost:3000`, confirm the dashboard loads and the database is connected.

- [X] T012 [US1] Verify `docker-compose.yml` `app` service: confirm `build.context: .`, `build.dockerfile: Dockerfile`, `restart: always`, `ports: - "3000:3000"`, `env_file: - .env.docker`, and `depends_on: db: condition: service_healthy`
- [X] T013 [US1] Verify `docker-compose.yml` `app` service `environment:` block passes all required env vars (`DATABASE_URL`, `GEMINI_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`)
- [ ] T014 [US1] Run `docker compose build` and confirm it exits 0 (tests pass, standalone build succeeds); fix any build errors before proceeding
- [ ] T015 [US1] Run `docker compose up -d` after a successful build, wait for `db` to report healthy and `app` to start; run `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000` and confirm it returns `200`
- [ ] T016 [US1] Stop the stack (`docker compose down`), restart it (`docker compose up -d`), and confirm data in the `postgres_data` volume is retained (connect via `docker compose exec db psql` and verify schema/data)

**Checkpoint**: US1 complete — full stack starts with one command and data persists across restarts.

---

## Phase 4: User Story 2 — Tests Gate the Build (Priority: P2)

**Goal**: Failing tests block the Docker build; no runner image is produced when any test fails.

**Independent Test**: Temporarily break one test, run `docker compose build`, confirm exit code is non-zero and no runner image exists; restore the test and confirm build succeeds.

- [X] T017 [US2] Confirm the `test` stage in `Dockerfile` is ordered **before** `build-prod` and `runner` stages so a test failure aborts the build before any production artifact is created
- [X] T018 [US2] Verify that `npm run test` in `package.json` invokes Vitest and that `-- --run` runs all tests non-interactively (no watch mode); fix the script if it is missing or wrong
- [ ] T019 [US2] Validate the test gate: open `tests/unit/services/audit.test.ts` (or any unit test file), add a deliberately failing assertion (`expect(true).toBe(false)`), run `docker compose build 2>&1 | tail -20`, confirm non-zero exit and message showing test failure; **restore the file immediately after confirming**
- [X] T020 [US2] Confirm the `runner` stage uses `FROM base AS runner` (not `FROM test` or `FROM build-prod`) so the test stage is a separate branch and does not add test artifacts to the runner image

**Checkpoint**: US2 complete — broken tests reliably block the build; passing tests produce a clean runner image.

---

## Phase 5: User Story 3 — Database Only for Local Dev (Priority: P3)

**Goal**: `docker compose up db` starts PostgreSQL on host port 5433 without starting the app container.

**Independent Test**: Run `docker compose up db -d`, confirm only the `db` container is running, connect with `psql -h localhost -p 5433 -U postgres` from the host (or via `docker compose exec`).

- [X] T021 [US3] Verify the `db` service in `docker-compose.yml` has no dependency on `app`; confirm it can be started independently with `docker compose up db`
- [ ] T022 [US3] Run `docker compose up db -d` and confirm: (a) only one container is running (`docker compose ps`), (b) it is the `db` container, (c) health check passes within 30 s
- [ ] T023 [US3] Confirm PostgreSQL is reachable on `localhost:5433` from the host: run `docker compose exec db pg_isready -U postgres -d dashboardseo` and confirm output is `accepting connections`
- [ ] T024 [US3] Run `docker compose down` to clean up after validation

**Checkpoint**: US3 complete — database-only mode works for local Next.js development.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T025 [P] Verify `.dockerignore` is effective: confirm `docker build --no-cache .` does not copy `node_modules/`, `specs/`, or `.env*` into the build context (check with `docker build --progress=plain` output)
- [X] T026 [P] Verify `next.config.ts` `output: 'standalone'` is the only output-related config change; confirm no other config conflicts with the Docker standalone build
- [X] T027 Add a `## Docker Setup` section to `README.md` (or verify it exists in `CLAUDE.md`) with: prerequisites, one-command quickstart, DB-only mode, migration step, and troubleshooting tips — reference `specs/002-dockerize-app/quickstart.md`
- [ ] T028 Run final end-to-end validation using `specs/002-dockerize-app/quickstart.md` Scenario 1 from start to finish on a clean Docker state (`docker compose down -v && docker compose up --build`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion — blocks all user stories
- **US1 (Phase 3)**: Depends on Phase 2 — primary deliverable, MVP
- **US2 (Phase 4)**: Depends on Phase 2 — can run after US1 or in parallel (different files)
- **US3 (Phase 5)**: Depends on Phase 2 — can run in parallel with US2 (different concerns)
- **Polish (Phase 6)**: Depends on all user story phases complete

### User Story Dependencies

- **US1 (P1)**: Depends on Foundational only — no dependency on US2 or US3
- **US2 (P2)**: Depends on Foundational only — Dockerfile test stage is independent of Compose wiring
- **US3 (P3)**: Depends on Foundational only — db service config is independent of app service

### Within Each User Story

- Verification tasks before validation tasks
- File edits before end-to-end runs
- Restore any deliberately broken files immediately after negative tests (T019)

### Parallel Opportunities

- T005, T006, T007 can run in parallel (different Dockerfile stages to verify)
- T009, T010 can run in parallel (different parts of docker-compose.yml)
- T025, T026 can run in parallel (different config files)
- US2 (Phase 4) and US3 (Phase 5) can run in parallel once Phase 2 is complete

---

## Parallel Example: Phase 2 Foundational

```bash
# Verify Dockerfile stages in parallel (all read-only checks):
Task T005: Verify builder stage
Task T006: Verify test stage
Task T007: Verify build-prod stage

# Verify Compose config in parallel:
Task T009: Verify db service config
Task T010: Verify postgres_data volume declaration
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T003)
2. Complete Phase 2: Foundational (T004–T011)
3. Complete Phase 3: User Story 1 (T012–T016)
4. **STOP and VALIDATE**: `docker compose up --build` → `http://localhost:3000` works
5. Ship MVP: full stack runs with one command

### Incremental Delivery

1. Setup + Foundational → config verified
2. US1 → full stack functional (MVP)
3. US2 → test gate validated
4. US3 → DB-only mode confirmed
5. Polish → docs and final end-to-end clean-run

---

## Notes

- [P] tasks = different files/concerns, no blocking dependencies between them
- T019 (negative test) **must restore** the test file immediately — never commit a deliberately failing test
- All `docker compose` commands assume Docker Compose V2 (`docker compose`, not `docker-compose`)
- `docker compose down -v` deletes the named volume — only use in T028 final clean-run, not between story validations
- Vitest must be invoked with `--run` (non-watch) inside Docker; interactive mode hangs the build
