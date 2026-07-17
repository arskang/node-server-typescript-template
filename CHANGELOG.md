# Changelog

## 1.0.0

- Initial template: Fastify + TypeScript, optional database layer (Prisma 7/Postgres via `@prisma/adapter-pg`, or native MongoDB driver), global error handling, JWT auth middleware, Vitest, ESLint + Prettier, Husky, Docker, GitHub Actions CI.
- Requires Node 22+ (bumped from 20/22/24 range) — required by Prisma 7's own tooling.
- `tsconfig.json` uses `module`/`moduleResolution: nodenext` (the `node`/"node10" setting is deprecated as of TypeScript 5.9 and will be removed in TS 7.0).
