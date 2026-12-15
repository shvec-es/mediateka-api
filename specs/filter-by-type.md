# Spec: filter the media list by type

Source: `PRD.md` and the answers of the product owner. ROADMAP task: "filter the media list by type".

## Goal

A user can see only the media items of one type (books, movies, series or games), while clients that do not ask for it keep today's list.

## Behavior: done when

1. A client can ask `GET /media` for one type with the optional query parameter `type`. Allowed values: `book`, `movie`, `series`, `game`. Example: `GET /media?type=book`.
2. With `type`, the list holds only the current user's items of that type.
3. Without `type`, the list holds items of all types, as today.
4. One request takes one type only. `type` given twice (for example `type=book&type=movie`) returns 400 in the current validation error format, with the error on `type`.
5. An unknown value (for example `type=comic`) or an empty value (`type=`) returns 400 in the current validation error format, with the error on `type`.
6. Values are case-sensitive: `type=Book` returns 400, like any other unknown value.
7. Spaces at the start and end of the value are ignored: `type=%20book%20` is the same as `type=book`. A value of only spaces counts as empty and returns 400.
8. `type` and `status` work together: an item must match both. Example: `GET /media?type=book&status=completed` returns only completed books.
9. The type filter works together with rating sort and pagination: all filters first, then sorting, then pages. This matches `specs/sort-by-rating.md`.
10. `totalItems` and `totalPages` count only the items that match all filters.
11. Without `sort`, the filtered list is newest first, as today.
12. Each user still sees only their own items (`PRD.md`, business rule 1).

## Edge cases

- No item matches the filters (for example `type=game` for a user without games): the response is 200 with an empty `items` list and `totalItems: 0`. It is not an error.
- A page past the last page of the filtered list: the response is 200 with an empty `items` list. `totalItems` and `totalPages` still describe the whole filtered list.
- An item's type can change after creation (current behavior, `PRD.md` open question 1). After the change, the item appears under its new type only.
- If an item's type or status changes while a client pages through a filtered list, the item can move to another page or leave the list. Pagination by `page` already behaves this way; this task does not change it.

## Out of scope

- More than one type in one request.
- More than one value of `status` in one request.
- Item counts per type (for example "12 books, 5 games").
- Sorting or grouping the list by type.
- Search by title.
- Answers to the open questions in `PRD.md`, including whether `type` can change after creation. Current behavior stays.
- Changes to the rating and completion rules.

## Open questions

None.
