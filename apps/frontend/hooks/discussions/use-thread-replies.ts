import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";
import { fetchReplies } from "@/lib/api/post/post.api";
import { toThreadComment } from "@/lib/discussions/to-thread-comment";

/** A discussion's comments, loaded when they're opened: each one followed by its answers. */
export function useThreadReplies(threadId: string) {
  const client = useApi();
  return useQuery({
    queryKey: discussionsKeys.comments(threadId),
    queryFn: async () => (await fetchReplies(client, threadId)).items.map((item) => toThreadComment(item, threadId)),
  });
}
