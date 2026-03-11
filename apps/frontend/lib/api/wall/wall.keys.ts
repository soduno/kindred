import type { ProfileTab } from "@/types/wall";

export const wallKeys = {
  all: ["wall"] as const,
  postLists: () => [...wallKeys.all, "posts"] as const,
  posts: (userId: string, tab: ProfileTab) => [...wallKeys.postLists(), userId, tab] as const,
  pending: () => [...wallKeys.all, "pending"] as const,
  settings: () => [...wallKeys.all, "settings"] as const,
};
