import type { Page } from "@some/contracts";

/**
 * Queries fetch one row more than the page size; if it's there, there is a next page, and the last
 * row shown is the cursor for it.
 */
export function toPage<Row extends { id: string }, Item>(
  rows: Row[],
  limit: number,
  toItem: (row: Row) => Item,
): Page<Item> {
  const shown = rows.slice(0, limit);
  const hasMore = rows.length > limit;
  return {
    items: shown.map(toItem),
    nextCursor: hasMore ? (shown.at(-1)?.id ?? null) : null,
  };
}
