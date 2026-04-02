# Quickstart: Running the App with Docker

**Branch**: `002-dockerize-app` | **Date**: 2026-04-02

## Prerequisites

- Docker Engine and Docker Compose V2 installed
- Valid API keys for Gemini, Stripe, and email (see `.env.docker` setup below)

---

## Scenario 1: Full stack (app + database)

### Step 1 — Configure environment

```sh
cp .env.docker .env.docker.local   # optional backup
```

Edit `.env.docker` and fill in all required values:

```env
DATABASE_URL=postgresql://postgres:postgres@db:5432/dashboardseo
GEMINI_API_KEY=your_key_here
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=user@example.com
EMAIL_PASS=your_pass
```

> **Note**: `DATABASE_URL` uses hostname `db` (the Compose service name) and port `5432` (internal). The host port `5433` is only for external access.

### Step 2 — Build and start

```sh
docker compose up --build
```

The build will:
1. Install npm dependencies
2. Run the full Vitest test suite — **build fails here if any test fails**
3. Generate Prisma client and build Next.js (standalone output)
4. Start PostgreSQL, wait for health check, then start the app

### Step 3 — Open the app

Navigate to `http://localhost:3000`

---

## Scenario 2: Database only (for local Next.js development)

```sh
docker compose up db
```

PostgreSQL will be available at `localhost:5433`.

Set `DATABASE_URL` in your local `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/dashboardseo
```

Then run the app locally:

```sh
npm run dev
```

---

## Common commands

| Command | Description |
|---------|-------------|
| `docker compose up --build` | Build images and start all services |
| `docker compose up db` | Start only the database |
| `docker compose down` | Stop all services (data preserved in volume) |
| `docker compose down -v` | Stop all services AND delete the database volume |
| `docker compose logs -f app` | Follow app logs |
| `docker compose exec app npx prisma migrate deploy` | Apply pending migrations |
| `docker compose exec app npx prisma studio` | Open Prisma Studio (binds to localhost) |

---

## Troubleshooting

**Build fails at test stage**  
→ A test is failing. Run `npm test` locally to identify the failing test before retrying the build.

**App exits immediately after start**  
→ Check `.env.docker` — a missing or malformed `DATABASE_URL` will crash the app on startup.  
→ Run `docker compose logs app` to see the error.

**Port already in use (3000 or 5433)**  
→ Stop the conflicting process or change the host port mapping in `docker-compose.yml`:  
`"3001:3000"` for the app or `"5434:5432"` for the db.

**Database data lost after `docker compose down`**  
→ Named volumes persist across `down`. Data is only deleted with `docker compose down -v`. Check `docker volume ls` to confirm `postgres_data` exists.
