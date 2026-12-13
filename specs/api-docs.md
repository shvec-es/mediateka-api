# Spec: API documentation

Source: `PRD.md` and the answers of the product owner. ROADMAP task: "API documentation".

## Goal

A reader who has never seen the code can learn what every endpoint does, try it, and trust that the description matches the API.

## Behavior: done when

1. The API description lives in `docs/openapi.yaml` (OpenAPI).
2. A Swagger UI page shows the description.
3. The page and the raw description file open without login.
4. The description covers all 9 endpoints: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /media`, `POST /media`, `GET /media/:id`, `PATCH /media/:id`, `DELETE /media/:id`.
5. Each endpoint lists its parameters, its request body, and its success responses.
6. Each endpoint lists its business and validation error responses: 400, 401, 404 (for an item) and 409, where they apply.
7. The shape of the 400 error is described once and reused by every endpoint that returns it.
8. The description states the business rules from `PRD.md` where they affect a client:
   - rating is an integer from 1 to 5;
   - rating exists only on completed items;
   - leaving `completed` clears the rating and the completion date;
   - title is 1-100 characters;
   - another user's item returns 404;
   - a duplicate email returns 409;
   - the list supports the `status` filter and pagination (`page`, `perPage`, max 100).
9. The login example uses the demo user from `README.md`.
10. On the page, a reader can send requests ("Try it out"). After `POST /auth/login` succeeds on the page, the next requests are authorized by the session cookie.
11. `CLAUDE.md` has a rule: a change to an endpoint, a schema, or the error format updates `docs/openapi.yaml` in the same commit.

## Edge cases

- "Try it out" on `PATCH` and `DELETE` changes real data in `dev.db`. This is accepted: the project runs locally with fictional data, and `npm run db:reset` restores it.
- A reader who is not logged in sees the page and can call `/auth/register` and `/auth/login`. The `/media` calls and `/auth/me` return 401 until login.
- The description shows 404, not 403, for another user's item.
- The description shows the current behavior only. The open questions in `PRD.md` are not documented as decisions.

## Out of scope

- Sorting the media list by rating. The code does not have it. The task that adds it updates the description.
- Filtering the media list by type. Same rule.
- An automatic check that compares the description with the code.
- The open questions from `PRD.md`.

## Decisions

- The Swagger UI page opens at `/docs`. The raw file opens at `/docs/openapi.yaml`. Both are always available: the project runs locally only, so `NODE_ENV` does not limit them.
- The description text is in English.
- The OpenAPI version is 3.0.3.
- The description lists only the business and validation errors of each endpoint: 400, 401, 404 for an item, 409. It does not list the general 500 or the 404 for unknown routes.
- Packages: `swagger-ui-express`, `yaml`, and `@types/swagger-ui-express` (dev). No extra layers.
- The page and the raw file are served by one router file, `src/docs/docs.router.ts`.
- The server reads `docs/openapi.yaml` once at start. A change to the file needs a restart.
- `POST /auth/logout` also lists 400 for a body that is not valid JSON: the JSON parser rejects it before the endpoint runs.
- `npm run format:check` passes on every file of the task.
