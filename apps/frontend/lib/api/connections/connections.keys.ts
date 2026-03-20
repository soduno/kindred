import type { ConnectionTab } from "@some/contracts";

export const connectionsKeys = {
  all: ["connections"] as const,
  lists: () => [...connectionsKeys.all, "list"] as const,
  list: (tab: ConnectionTab, search: string) => [...connectionsKeys.lists(), tab, search] as const,
  counts: () => [...connectionsKeys.all, "counts"] as const,
};
