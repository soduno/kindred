import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useThreadCache } from "@/hooks/discussions/use-thread-cache";
import { setReaction } from "@/lib/api/feed/feed.api";
import type { GroupReactionKind, GroupThread } from "@/types/discussions";

interface ReactionChange {
  threadId: string;
  kind: GroupReactionKind | null;
}

/** My vote moves the total by one only when I had none or take it away. */
function withReaction(thread: GroupThread, kind: GroupReactionKind | null): GroupThread {
  const before = thread.myReaction ? 1 : 0;
  const after = kind ? 1 : 0;
  return { ...thread, myReaction: kind, reactionTotal: thread.reactionTotal - before + after };
}

export function useSetThreadReaction() {
  const client = useApi();
  const cache = useThreadCache();

  return useMutation({
    mutationFn: ({ threadId, kind }: ReactionChange) => setReaction(client, threadId, kind),
    onMutate: ({ threadId, kind }) => cache.update(threadId, (thread) => withReaction(thread, kind)),
    onError: (_error, _change, context) => cache.restore(context),
    onSuccess: (result) =>
      cache.write(result.postId, (thread) => ({
        ...thread,
        myReaction: result.myReaction,
        reactionTotal: result.reactionTotal,
      })),
  });
}
