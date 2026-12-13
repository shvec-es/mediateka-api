# mediateka-api

REST API for a personal list of books, movies, series and games. Express 5, Zod 4, Prisma 7 on SQLite. Node 24 runs the `.ts` files directly: no build step.

## Docs

- `PRD.md`: read before changing product behavior, business rules, or when a task touches an open question.
- `ROADMAP.md`: read when choosing what to work on next, or when the user asks about planned tasks.
- `specs/`: read the spec of a feature before you build or change that feature.
- `docs/openapi.yaml`: the API description, served at `/docs`. A change to an endpoint, a schema or the error format updates it in the same commit.

## Reuse before writing new code

- Validation: Zod schemas in `src/auth/auth.schema.ts` and `src/media/media.schema.ts`. Extend them. Build enums from the Prisma enums, as `media.schema.ts:4-5` does.
- Wire validation through `validate({ body, query, params })` (`src/middleware/validate.ts`). Controllers read parsed query and params from `res.locals`, because Express 5 `req.query` is read-only.
- Errors: throw `ZodError` or `createError(status, message)` (`http-errors`). `src/middleware/error-handler.ts` formats both. Do not write per-route error responses.
- Current user: `getAuthUser(res)` (`src/middleware/authenticate.ts`). Scope every media query by `userId`, as `src/media/media.service.ts` does.
- Rating and completion: `applyCompletionRule` (`src/media/completion-rule.ts`). Call it for every create and update. Do not set `rating` or `completedAt` elsewhere.
- Env: read `env` from `src/config/env.ts`, never `process.env`. Add new variables to its Zod schema and to `.env.example`.
- Token hashing: `hashToken` (`src/helpers/hash-token.ts`).
- New feature: add a folder with `<feature>.router.ts`, `.controller.ts`, `.service.ts`, `.schema.ts`, and mount it in `src/app.ts`. Services are imported as `* as xService`.

## Checks

Run these three after every change. All pass on the initial commit.

- `npm run lint`
- `npm run typecheck`
- `npm run format:check`

## Traps

- No `test` script exists and there are no test files. Vitest and supertest are installed. Do not run `npx vitest`: `vitest.global-setup.ts` deletes `test.db` and runs `prisma migrate deploy`.
- `npm run db:reset` wipes `dev.db` and reseeds it. Run it only when the user asks.
- `.env` is secret. Read `.env.example` instead.
- Imports use the `.ts` extension. `tsconfig.json` sets `erasableSyntaxOnly` and `verbatimModuleSyntax`: no enums, no namespaces, and `import type` for types.
- `generated/prisma` is gitignored. Run `npx prisma generate` after a schema change.
- Prisma enums are stored as TEXT without CHECK constraints. Zod is the only guard on enum values.
- Another user's media item returns 404, not 403. Keep it.
- Moving an item out of `completed` clears `rating` and `completedAt`. Keep it unless the user decides otherwise (see open questions in `PRD.md`).
