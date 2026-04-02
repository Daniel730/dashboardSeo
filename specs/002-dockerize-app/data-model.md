# Data Model: Dockerize App

**Branch**: `002-dockerize-app` | **Date**: 2026-04-02

## Overview

This feature introduces **no new data entities**. It is a pure infrastructure feature that containerises the existing application and database without changing the data model.

The existing Prisma schema (`prisma/schema.prisma`) remains the authoritative source of truth for all entities. The `prisma generate` command is executed inside the Docker build stages (`test` and `build-prod`) to ensure the Prisma client is compiled into the image.

## Infrastructure State

The following infrastructure objects are introduced or managed by this feature:

| Object | Type | Description |
|--------|------|-------------|
| `postgres_data` | Docker named volume | Persists PostgreSQL data directory across container restarts |
| `app` | Docker Compose service | Runs the Next.js production server |
| `db` | Docker Compose service | Runs PostgreSQL 16 Alpine |
| `.env.docker` | Configuration file | Supplies runtime secrets to the app container (git-ignored) |

## Migration Strategy

Migrations run automatically on every `docker compose up` via the dedicated `migrate` service. This service:
- Builds from the `build-prod` Dockerfile stage (has full `node_modules` + Prisma CLI)
- Runs `npx prisma migrate deploy` against the database
- Must exit successfully before the `app` service starts (`service_completed_successfully` condition)

To apply migrations manually (e.g. from the host):

```sh
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/dashboardseo" npx prisma migrate deploy
```
