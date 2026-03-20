import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { answerRequest } from "@/lib/api/connections/connections.api";
import { connectionsKeys } from "@/lib/api/connections/connections.keys";
import { meKeys } from "@/lib/api/me/me.keys";
import type { Contact } from "@/types/connections";

interface Answer {
  userId: string;
  accept: boolean;
}

/** Optimistic: the request leaves the list at once; followers and counts refresh afterwards. */
export function useAnswerRequest() {
  const client = useApi();
  const queryClient = useQueryClient();
  const listsKey = connectionsKeys.lists();

  return useMutation({
    mutationFn: ({ userId, accept }: Answer) => answerRequest(client, userId, accept),
    onMutate: async ({ userId }) => {
      await queryClient.cancelQueries({ queryKey: listsKey });
      const snapshot = queryClient.getQueriesData<Contact[]>({ queryKey: listsKey });
      queryClient.setQueriesData<Contact[]>({ queryKey: listsKey }, (people) =>
        people?.filter((person) => person.id !== userId),
      );
      return { snapshot };
    },
    onError: (_error, _answer, context) => {
      for (const [key, people] of context?.snapshot ?? []) queryClient.setQueryData(key, people);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: connectionsKeys.all });
      queryClient.invalidateQueries({ queryKey: meKeys.all });
    },
  });
}
