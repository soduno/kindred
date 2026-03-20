import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { connectionsKeys } from "@/lib/api/connections/connections.keys";
import { feedKeys } from "@/lib/api/feed/feed.keys";
import { meKeys } from "@/lib/api/me/me.keys";
import { setFollowing } from "@/lib/api/users/users.api";
import type { Contact } from "@/types/connections";

interface FollowChange {
  userId: string;
  following: boolean;
}

/** Optimistic Follow / Following in the connection lists; counts and the feed refresh afterwards. */
export function useFollowContact() {
  const client = useApi();
  const queryClient = useQueryClient();
  const listsKey = connectionsKeys.lists();

  return useMutation({
    mutationFn: ({ userId, following }: FollowChange) => setFollowing(client, userId, following),
    onMutate: async ({ userId, following }) => {
      await queryClient.cancelQueries({ queryKey: listsKey });
      const snapshot = queryClient.getQueriesData<Contact[]>({ queryKey: listsKey });
      queryClient.setQueriesData<Contact[]>({ queryKey: listsKey }, (people) =>
        people?.map((person) => (person.id === userId ? { ...person, following } : person)),
      );
      return { snapshot };
    },
    onError: (_error, _change, context) => {
      for (const [key, people] of context?.snapshot ?? []) queryClient.setQueryData(key, people);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: connectionsKeys.all });
      queryClient.invalidateQueries({ queryKey: feedKeys.list("following") });
      queryClient.invalidateQueries({ queryKey: meKeys.all });
    },
  });
}
