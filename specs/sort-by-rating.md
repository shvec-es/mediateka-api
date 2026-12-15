# Spec: sort the media list by rating

Source: `PRD.md` and the answers of the product owner. ROADMAP task: "sort the media list by rating".

## Goal

A user can see their media list ordered by rating, best or worst first, while clients that do not ask for it keep today's order.

## Behavior: done when

1. A client can ask `GET /media` to sort by rating with the optional query parameter `sort=rating`. `rating` is the only allowed value of `sort`.
2. Without `sort`, the order stays as today: newest first. This is the only way to get that order: no value of `sort` gives it.
3. The optional query parameter `order` sets the direction: `desc` is highest rating first (5 → 1), `asc` is lowest rating first (1 → 5). Example: `GET /media?sort=rating&order=asc`.
4. With `sort=rating` and no `order`, the list is highest rating first (`desc`).
5. Items without a rating stay in the list and come after all rated items, in both directions.
6. Items with the same rating are ordered newest first. The same rule applies inside the group of items without a rating.
7. Rating sort works together with the `status` filter and pagination (`page`, `perPage`): the list is filtered first, then sorted, then split into pages.
8. An unknown value of `sort` (for example `sort=createdAt`) or of `order` returns 400 in the current validation error format.
9. `order` without `sort` returns 400 in the current validation error format, with the error on `order`.
10. Each user still sees only their own items (`PRD.md`, business rule 1).

## Edge cases

- Items without a rating are of two kinds: items that are not `completed` (they cannot have a rating) and `completed` items with no rating set. Both kinds count as "without a rating".
- With `status=planned` or `status=in_progress`, no item has a rating. Rating sort then returns the items newest first.
- With `status=completed`, the list holds rated items first, then completed items without a rating.
- The order is stable: the same data and the same query give the same order, so paging does not repeat or skip items.
- If an item's rating or status changes while a client pages through the list, the item can move to another page. Pagination by `page` already behaves this way; this task does not change it.

## Out of scope

- Sorting by other fields: title, creation date, completion date.
- Sorting by more than one field at a time.
- Filtering by type. It is a separate ROADMAP task. Note for that task: rating sort must work together with the type filter, in the same order as with `status`: all filters first, then sorting, then pages.
- A filter for "rated only" or "unrated only".
- Changes to the rating and completion rules. `PRD.md` business rule 4 and the open questions in `PRD.md` stay as they are.

## Open questions

None.
