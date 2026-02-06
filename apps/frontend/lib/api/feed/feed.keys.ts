import type { FeedTab } from "@some/contracts";

export const feedKeys = {
  all: ["feed"] as const,
  lists: () => [...feedKeys.all, "list"] as const,
  list: (tab: FeedTab) => [...feedKeys.lists(), tab] as const,
};
