import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useThreadCache } from "@/hooks/discussions/use-thread-cache";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";
import { createPost } from "@/lib/api/feed/feed.api";
import { toThreadComment } from "@/lib/discussions/to-thread-comment";
import type { ThreadComment } from "@/types/discussions";

interface NewComment {
  threadId: string;
  text: string;
}

/** A comment is a reply to the discussion; it shows last, and the count on the card moves. */
export function useAddComment() {
  const client = useApi();
  const queryClient = useQueryClient();
  const cache = useThreadCache();

  return useMutation({
    mutationFn: async ({ threadId, text }: NewComment) =>
      toThreadComment(await createPost(client, { body: text, replyToId: threadId }), threadId),
    onSuccess: (comment, { threadId }) => {
      queryClient.setQueryData<ThreadComment[]>(
        discussionsKeys.comments(threadId),
        (comments) => comments && [...comments, comment],
      );
      cache.write(threadId, (thread) => ({ ...thread, commentCount: thread.commentCount + 1 }));
    },
  });
}
