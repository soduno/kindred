import { useQueryClient } from "@tanstack/react-query";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";
import { replaceThread } from "@/lib/discussions/replace-thread";
import type { GroupThread } from "@/types/discussions";

/** Optimistic helpers that change one thread in every cached thread list (feed and group pages). */
export function useThreadCache() {
  const queryClient = useQueryClient();
  const listsKey = discussionsKeys.threadLists();

  async function update(threadId: string, change: (thread: GroupThread) => GroupThread) {
    await queryClient.cancelQueries({ queryKey: listsKey });
    const snapshot = queryClient.getQueriesData<GroupThread[]>({ queryKey: listsKey });
    queryClient.setQueriesData<GroupThread[]>({ queryKey: listsKey }, (threads) =>
      replaceThread(threads, threadId, change),
    );
    return { snapshot };
  }

  function restore(context: { snapshot: [readonly unknown[], GroupThread[] | undefined][] } | undefined) {
    for (const [key, threads] of context?.snapshot ?? []) {
      queryClient.setQueryData(key, threads);
    }
  }

  function write(threadId: string, change: (thread: GroupThread) => GroupThread) {
    queryClient.setQueriesData<GroupThread[]>({ queryKey: listsKey }, (threads) =>
      replaceThread(threads, threadId, change),
    );
  }

  return { update, restore, write };
}
