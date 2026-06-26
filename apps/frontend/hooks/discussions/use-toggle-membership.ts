import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { setMembership } from "@/lib/api/discussions/discussions.api";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";
import type { Group } from "@/types/discussions";

/** Optimistic join / leave; the joined feed and counts refresh afterwards. */
export function useToggleMembership() {
  const client = useApi();
  const queryClient = useQueryClient();
  const groupsKey = discussionsKeys.groups();

  return useMutation({
    mutationFn: (group: Group) => setMembership(client, group.communityId, !group.joined),
    onMutate: async (group) => {
      await queryClient.cancelQueries({ queryKey: groupsKey });
      const snapshot = queryClient.getQueryData<Group[]>(groupsKey);
      const joined = !group.joined;
      queryClient.setQueryData<Group[]>(groupsKey, (groups) =>
        groups?.map((candidate) =>
          candidate.id === group.id
            ? { ...candidate, joined, memberCount: candidate.memberCount + (joined ? 1 : -1) }
            : candidate,
        ),
      );
      return { snapshot };
    },
    onError: (_error, _group, context) => queryClient.setQueryData(groupsKey, context?.snapshot),
    onSettled: () => queryClient.invalidateQueries({ queryKey: discussionsKeys.all }),
  });
}
