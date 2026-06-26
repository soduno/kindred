import type { DiscussionTab } from "@some/contracts";
import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchDiscussions } from "@/lib/api/discussions/discussions.api";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";
import { toGroupThread } from "@/lib/discussions/to-group-thread";

/** The newest page of discussions for a tab, in one community or across them. */
export function useThreads(tab: DiscussionTab, communityId: string | null, enabled = true) {
  const client = useApi();
  return useQuery({
    queryKey: discussionsKeys.threads(tab, communityId),
    queryFn: async () => (await fetchDiscussions(client, tab, communityId)).items.map(toGroupThread),
    enabled,
  });
}
