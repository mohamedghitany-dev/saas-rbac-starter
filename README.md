# SaaS RBAC Starter

A minimal, production-shaped multi-tenant backend: JWT authentication, role-based
access control, and strict tenant isolation, built with NestJS, Prisma and
PostgreSQL.

This is a distilled, original version of a pattern I use in real client products
(multi-tenant SaaS platforms where each organization's data must never be
visible to another organization). No client code or data is in this repo —
it's rebuilt from scratch as a clean reference implementation.

## What it demonstrates

- **Multi-tenancy by construction.** Every row (`User`, `Project`, `Task`) carries
  an `organizationId`, and every query in the service layer filters by it. A
  user from one organization gets a `404`, not a `403`, when guessing another
  organization's project id — the record simply doesn't exist from their point
  of view.
- **JWT auth** (`@nestjs/passport` + `passport-jwt`): `register` creates a new
  organization and its first `OWNER`; `login` returns a signed access token.
- **Role-based guards**, not hardcoded checks. A generic `RolesGuard` reads a
  `@Roles(...)` decorator off the route handler and compares it to the caller's
  role — adding a new role or restricting a new endpoint never touches the
  guard itself (see `src/common/roles.guard.ts`).
- **Three roles**: `OWNER` (full access), `MEMBER` (day-to-day work: create
  projects/tasks, move tasks across a board), `VIEWER` (read-only).
- **Tests** for the two things that actually matter in a multi-tenant system:
  the guard's role logic (`roles.guard.spec.ts`) and that cross-tenant reads
  are rejected (`projects.service.spec.ts`).

## Stack

NestJS 10 · Prisma 5 · PostgreSQL · TypeScript (strict mode) · class-validator ·
bcrypt · Jest

## Project layout

```
src/
  auth/        register/login, JWT strategy & guard
  common/      Roles decorator + guard, CurrentUser decorator
  prisma/      PrismaService/PrismaModule
  projects/    tenant-scoped CRUD, role-gated writes
  tasks/       nested under a project, status updates
prisma/
  schema.prisma
```

## Running it locally

```bash
cp .env.example .env     # set DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate dev --name init
npm run start:dev
```

## Example flow

```bash
# 1. Register — creates an organization and its OWNER
curl -X POST localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"organizationName":"Acme Inc","email":"owner@acme.com","password":"StrongPass123"}'

# 2. Use the returned accessToken as a Bearer token from here on
curl -X POST localhost:3000/projects \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Website redesign"}'

# 3. A VIEWER hitting the same endpoint gets a 403 (RolesGuard), not a 500
```

## Tests

```bash
npm test
```

## Why this exists

This repo exists to show working code and the reasoning behind it, not to be a
polished SaaS product. The multi-tenant + RBAC pattern here is the same one
used in production in my client projects — this is the reusable core,
open-sourced on its own.

## License

MIT — see [LICENSE](./LICENSE).
