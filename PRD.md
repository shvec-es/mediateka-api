# PRD: mediateka-api

## Product

A REST API where each user keeps a personal list of books, movies, series and games. One user is one person. There is no frontend. The project runs locally only. There is no deployment and there are no tests yet.

## Features

- Register, log in, log out, read the current user (`/auth`). Cookie session, 7 days.
- Media items (`/media`): list, create, read, update, delete.
- List supports a `status` filter and pagination (`page`, `perPage`, max 100).
- List supports sorting by rating (`sort=rating`, `order=desc|asc`, default `desc`). Items without a rating come last; ties are newest first. See `specs/sort-by-rating.md`.
- List supports a `type` filter (`type=book|movie|series|game`), one type per request. It works together with `status`, sorting and pagination. See `specs/filter-by-type.md`.
- Each item has a title (1-100 chars), a type (book, movie, series, game), a status (planned, in_progress, completed), and an optional rating.

## Business rules

1. Each user sees and changes only their own items. Another user's item returns 404.
2. Rating is an integer from 1 to 5.
3. Rating exists only on completed items.
4. Current behavior, kept as is: leaving `completed` clears the rating and the completion date.

## Planned

None.

## Open questions

Not answered yet. Do not change the current behavior without a decision.

1. Can `type` change after creation? The code allows it (`src/media/media.schema.ts:21`).
2. Is there a limit on items per user? The code has none.
3. Must titles be unique per user and type? The code has no check.
4. Should the API ask for confirmation before a status change clears the rating? The code does not.
5. May a user set `completedAt` by hand? The code always sets it to the server time.
6. Final password and session policy. The code has a minimum of 8 characters and 7-day sessions.

## Business rules taken from the code

| Rule                                                                          | Where                                                            |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Rating only for `completed`; otherwise 400 on `rating`                        | `src/media/completion-rule.ts:22-30`                             |
| A non-completed status resets `rating` and `completedAt` to null              | `src/media/completion-rule.ts:32`                                |
| Entering `completed` sets `completedAt` to now                                | `src/media/completion-rule.ts:43`                                |
| A completed item keeps `completedAt`; its rating can change                   | `src/media/completion-rule.ts:35-41`                             |
| Rating is an integer from 1 to 5                                              | `src/media/media.schema.ts:9`                                    |
| Title is trimmed, 1-100 chars                                                 | `src/media/media.schema.ts:7`                                    |
| New item status defaults to `planned`                                         | `src/media/media.schema.ts:14`                                   |
| Update needs at least one field; unknown fields are rejected                  | `src/media/media.schema.ts:18-29`                                |
| Page size 1-100, default 20; page starts at 1                                 | `src/media/media.schema.ts:35-36`                                |
| Items are scoped by `userId`; list order is newest first unless `sort=rating` | `src/media/media.service.ts:51`, `src/media/media.service.ts:57` |
| Session lives 7 days                                                          | `src/auth/auth.service.ts:9`                                     |
| Duplicate email gives 409                                                     | `src/auth/auth.service.ts:50`                                    |
| Password is at least 8 characters; email is lowercased                        | `src/auth/auth.schema.ts:3-8`                                    |
