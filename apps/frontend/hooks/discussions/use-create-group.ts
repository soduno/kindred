import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { createCommunity } from "@/lib/api/discussions/discussions.api";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";
import { toGroup } from "@/lib/discussions/to-group";
import type { Group, NewGroup } from "@/types/discussions";

export function useCreateGroup() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, about, category }: NewGroup) =>
      toGroup(await createCommunity(client, { name, description: about, topic: category })),
    onSuccess: (group) => {
      queryClient.setQueryData<Group[]>(discussionsKeys.groups(), (groups) => groups && [group, ...groups]);
      queryClient.invalidateQueries({ queryKey: discussionsKeys.myCommunities() });
    },
  });
}
