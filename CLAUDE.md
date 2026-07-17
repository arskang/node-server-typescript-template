# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

This repo enforces Yarn (`preinstall` runs `only-allow yarn`) and requires Node 22+ (Prisma 7's own tooling requires it, independent of which database provider is used).

- `yarn dev` — run with hot reload (`tsx watch src/index.ts`)
- `yarn build` — type-check and compile `src/` to `dist/`
- `yarn start` — run the compiled server (`dist/index.js`)
- `yarn test` — run the full Vitest suite once
- `yarn test:watch` — Vitest watch mode
- `npx vitest run tests/example.test.ts` — run a single test file
- `npx vitest run -t "returns ok"` — run tests matching a name
- `yarn lint` — ESLint (flat config, type-checked via `tsconfig.eslint.json`)
- `yarn format` — Prettier write
- `yarn db:generate` — regenerate the Prisma client (needed after editing `prisma/schema.prisma`)
- `yarn db:migrate` — create/apply a Postgres migration (dev)
- `yarn db:push` — push the Prisma schema without a migration (used for iterating without a migration history)
- `yarn db:studio` — open Prisma Studio

Tests use Fastify's `app.inject()` (see `tests/*.test.ts`), so no real HTTP server or port binding is needed to run them. `DATABASE_PROVIDER` defaults to `none`, so the test suite and default `yarn dev` never require a real database.

## Architecture

This is a Fastify 5 + TypeScript service template. The database layer is optional and provider-agnostic by design — read `src/db/index.ts` before assuming Postgres or MongoDB is in use.

### Request flow and the routing convention

Routes are NOT registered ad hoc against the Fastify instance. Each feature under `src/routes/<feature>/` exports a `FeatureRoutes` object (`{ prefix, routes }`, see `src/types/route.ts`), with one file per endpoint under `controllers/` exporting a plain Fastify `RouteOptions`. All feature route groups are aggregated in `src/routes/index.ts`, and `buildApp()` (`src/server/fastify.ts`) concatenates `prefix + route.url` when registering — so a controller's `url` must be `''` (not `'/'`) if it's the collection root of a prefixed feature, otherwise Fastify's trailing-slash handling will 404 it. To add a feature, copy `src/routes/example/`.

### Error handling has no per-route try/catch

`buildApp()` installs one global `setErrorHandler` that maps `ZodError` → 400, the `AppError` hierarchy (`src/helpers/errors.ts`: `NotFoundError`, `ValidationError`, `UnauthorizedError`) → their status code, and anything else → 500. Route handlers and `zod.parse()` calls are expected to just `throw`; do not add local try/catch blocks that swallow this and hand-roll a response.

### Server abstraction

`src/server/index.ts`'s `Server` class wraps a `ServerProvider` interface (`src/server/types.ts`); `FastifyProvider` (`src/server/fastify.ts`) is the only implementation. `buildApp()` is exported separately from `FastifyProvider` specifically so tests can build an app instance and call `.inject()` on it without going through `start()`/`listen()`.

### Fastify preHandler hooks must stay `async`, even without an `await`

`src/middlewares/auth.ts`'s `verifyToken` is deliberately `async` with an eslint-disable for `require-await`. If a `preHandler` hook returns a plain (non-Promise) value instead of a promise, Fastify's hook runner never calls its internal `next()` and the request hangs forever on the success path — this was discovered empirically, not merely a lint nitpick. Route *handlers* (not hooks) don't have this constraint and can be plain synchronous functions (see `src/routes/health/index.ts`).

### Database provider dispatch

`DATABASE_PROVIDER` (validated in `src/config/env.ts` via Zod, one of `postgres | mongodb | none`) selects the active backend at runtime through dynamic `import()` in `src/db/index.ts` — note the imports use explicit `.js` extensions (`./postgres/client.js`) even though the source files are `.ts`; this is required because `tsconfig.json` uses `moduleResolution: "nodenext"`, which enforces extension-checked specifiers for dynamic imports regardless of the fact the project still compiles to CommonJS. Static relative imports elsewhere in the codebase are unaffected by this rule.

If a project built from this template only ever needs one provider, delete the other's folder under `src/db/`, its dependency in `package.json`, and the corresponding branch in `src/db/index.ts` (see README's "Choosing (or removing) a database" section for the full list of files touched, including `Dockerfile`/`docker-compose.yml`).

### Prisma 7's driver-adapter requirement

The Postgres client (`src/db/postgres/client.ts`) constructs `PrismaClient` with an explicit `@prisma/adapter-pg` adapter — Prisma 7 removed the ability to connect from a bare `url` in `prisma/schema.prisma`'s `datasource` block, so a project generated from this template must not "simplify" that back to `new PrismaClient()`. The connection string is instead read in two separate places: `prisma.config.ts` (used by the CLI — migrate/studio/db push) and `src/db/postgres/client.ts` (used by the runtime adapter). Also note: with the driver adapter, `prisma.$connect()` no longer eagerly validates connectivity at boot the way the old engine binary did — an unreachable database only surfaces its error on the first real query, not at startup.

### MongoDB client is a shared singleton, not per-request

`src/db/mongodb/client.ts` opens one `MongoClient` and reuses it (`getMongoDb()` memoizes the `Db` instance at module scope). Do not reintroduce a connect-per-request pattern here.
