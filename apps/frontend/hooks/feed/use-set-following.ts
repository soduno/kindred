import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { feedKeys } from "@/lib/api/feed/feed.keys";
import { meKeys } from "@/lib/api/me/me.keys";
import { setFollowing } from "@/lib/api/users/users.api";
import { usersKeys } from "@/lib/api/users/users.keys";
import type { Suggestion } from "@/types/feed";

interface FollowChange {
  userId: string;
  following: boolean;
}

/** Optimistic follow from the suggestions; the Following feed and my counts refresh afterwards. */
export function useSetFollowing() {
  const client = useApi();
  const queryClient = useQueryClient();
  const suggestionsKey = usersKeys.suggestions();

  return useMutation({
    mutationFn: ({ userId, following }: FollowChange) => setFollowing(client, userId, following),
    onMutate: async ({ userId, following }) => {
      await queryClient.cancelQueries({ queryKey: suggestionsKey });
      const snapshot = queryClient.getQueryData<Suggestion[]>(suggestionsKey);
      queryClient.setQueryData<Suggestion[]>(suggestionsKey, (people) =>
        people?.map((person) => (person.id === userId ? { ...person, following } : person)),
      );
      return { snapshot };
    },
    onError: (_error, _change, context) => {
      queryClient.setQueryData(suggestionsKey, context?.snapshot);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feedKeys.list("following") });
      queryClient.invalidateQueries({ queryKey: meKeys.all });
    },
  });
}
