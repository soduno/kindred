import type { DiscussionTab } from "@some/contracts";

export const discussionsKeys = {
  all: ["discussions"] as const,
  groups: () => [...discussionsKeys.all, "groups"] as const,
  myCommunities: () => [...discussionsKeys.all, "my-communities"] as const,
  threadLists: () => [...discussionsKeys.all, "threads"] as const,
  threads: (tab: DiscussionTab, communityId: string | null) =>
    [...discussionsKeys.threadLists(), tab, communityId ?? "all"] as const,
  comments: (threadId: string) => [...discussionsKeys.all, "comments", threadId] as const,
};
