# node-server-typescript-template

Reusable starting point for a Node.js + TypeScript HTTP service on Fastify, with an optional database layer
(PostgreSQL via Prisma, or MongoDB via the native driver) that you can swap or remove entirely.

## Features

- **Fastify 5** with a thin `Server` / `ServerProvider` abstraction (`src/server/`), so the framework stays swappable.
- **Global error handling** — a single `setErrorHandler` maps `ZodError` and the `AppError` hierarchy
  (`NotFoundError`, `ValidationError`, `UnauthorizedError`) to consistent JSON responses. No per-route try/catch needed.
- **Env validation at boot** via Zod (`src/config/env.ts`) — the process exits with a clear message if required vars are missing.
- **JWT auth** as a Fastify `preHandler` (`src/middlewares/auth.ts`), applied per-route.
- **Optional database**, selected by `DATABASE_PROVIDER`:
  - `postgres` — [Prisma 7](https://www.prisma.io/) client via the `@prisma/adapter-pg` driver adapter (mandatory
    as of Prisma 7 — the connection URL lives in `prisma.config.ts`, not in the schema).
  - `mongodb` — native `mongodb` driver with a shared client (not reconnected per request).
  - `none` — no database wired up at all.
- **Vitest** for tests, using Fastify's `app.inject()` (no HTTP server needed for tests).
- **ESLint (flat config) + Prettier + Husky/lint-staged** pre-commit checks.
- **Docker** multi-stage build + `docker-compose.yml` (Postgres/Mongo behind profiles) for local dev.
- **GitHub Actions CI** running lint, tests, and build on every push/PR to `main`.

## Requirements

- Node 22+ (see `.nvmrc`; required by Prisma 7's tooling even if you don't use the Postgres provider)
- Yarn (enforced via `preinstall`; this repo is not npm-compatible on purpose — see `package.json#scripts.preinstall`)

## Getting started

```bash
yarn install
cp .env.example .env
yarn dev
```

The server starts on `http://localhost:3000` with no database required — `GET /health` and `GET /examples/:id` work out of the box.

## Environment variables

| Variable            | Required                 | Description                                                   |
| ------------------- | ------------------------- | --------------------------------------------------------------- |
| `NODE_ENV`          | no (default `development`) | `development` \| `test` \| `production`                        |
| `PORT`              | no (default `3000`)        | HTTP port                                                       |
| `LOG_LEVEL`         | no (default `info`)        | Pino log level                                                  |
| `JWT_SECRET`        | yes                        | Secret used to verify `Authorization: Bearer` tokens            |
| `DATABASE_PROVIDER` | no (default `none`)        | `postgres` \| `mongodb` \| `none`                               |
| `DATABASE_URL`      | if `DATABASE_PROVIDER=postgres` | Postgres connection string (Prisma)                        |
| `MONGODB_URI`       | if `DATABASE_PROVIDER=mongodb`  | MongoDB connection string                                   |

## Scripts

| Script              | Description                                  |
| ------------------- | --------------------------------------------- |
| `yarn dev`          | Run with hot reload (`tsx watch`)             |
| `yarn build`        | Type-check and compile to `dist/`             |
| `yarn start`        | Run the compiled server (`dist/index.js`)     |
| `yarn test`         | Run tests once                                |
| `yarn test:watch`   | Run tests in watch mode                       |
| `yarn lint`         | ESLint                                        |
| `yarn format`       | Prettier write                                |
| `yarn db:generate`  | Generate the Prisma client                    |
| `yarn db:migrate`   | Create/apply a Postgres migration (dev)       |
| `yarn db:push`      | Push the Prisma schema without a migration    |
| `yarn db:studio`    | Open Prisma Studio                            |

## Project structure

```
src/
├── index.ts               # entry point: loads env, connects DB (if any), starts the server
├── config/env.ts          # Zod-validated environment config
├── server/                # ServerProvider abstraction + Fastify implementation
├── routes/
│   ├── health/             # GET /health, GET /version (unauthenticated)
│   └── example/            # example feature: one file per endpoint under controllers/
│       └── controllers/
├── db/
│   ├── index.ts            # connectDatabase()/disconnectDatabase() dispatch on DATABASE_PROVIDER
│   ├── postgres/client.ts   # Prisma client singleton
│   └── mongodb/client.ts    # shared MongoClient singleton
├── middlewares/auth.ts      # JWT verifyToken preHandler
├── helpers/errors.ts        # AppError hierarchy used by the global error handler
└── types/                   # FeatureRoutes, AuthClaims, Fastify module augmentation
tests/                       # Vitest, using app.inject()
prisma/schema.prisma          # Postgres schema (only used when DATABASE_PROVIDER=postgres)
prisma.config.ts              # Prisma 7 CLI config — connection URL for migrate/studio lives here
```

Add a new feature by copying `src/routes/example/`: one `RouteOptions` per file under `controllers/`, aggregated
into a `FeatureRoutes` in the feature's `index.ts`, then registered in `src/routes/index.ts`.

## Choosing (or removing) a database

Set `DATABASE_PROVIDER` in `.env` to `postgres`, `mongodb`, or `none`.

- **Postgres**: edit `prisma/schema.prisma`, run `yarn db:migrate`, then use `prisma` from `src/db/postgres/client.ts`.
  The connection string is read from `DATABASE_URL` by both `prisma.config.ts` (CLI: migrate/studio/db push) and
  `src/db/postgres/client.ts` (runtime, via the `@prisma/adapter-pg` driver adapter — Prisma 7 no longer connects
  from a `url` in the schema itself).
- **MongoDB**: use `getMongoDb()` from `src/db/mongodb/client.ts` to get a `Db` instance.
- **Neither**: if you'll only ever use one provider (or none), delete the unused folder under `src/db/`, its
  dependencies (`@prisma/client`/`@prisma/adapter-pg`/`prisma`/`pg` or `mongodb`) from `package.json`, and the
  corresponding lines in `src/db/index.ts`, `Dockerfile`, and `docker-compose.yml`. Postgres users should also
  remove `prisma.config.ts`.

Note: with the Postgres driver adapter, `prisma.$connect()` no longer eagerly validates connectivity at boot the
way the old engine did — an unreachable database surfaces its error on the first query, not at startup.

## Local database with Docker

```bash
docker compose --profile postgres up -d   # Postgres on localhost:5432
docker compose --profile mongodb up -d    # MongoDB on localhost:27017
```

## Docker (app image)

```bash
docker build -t node-server-typescript-template .
docker run --env-file .env -p 3000:3000 node-server-typescript-template
```

## License

ISC
