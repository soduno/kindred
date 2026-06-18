import { useGroup } from "@/hooks/discussions/use-group";
import { useThreads } from "@/hooks/discussions/use-threads";
import { useWatchPosts } from "@/hooks/realtime/use-watch-posts";
import type { ThreadSort } from "@/types/discussions";

export type ThreadFilter = "all" | "pinned";

/** One group's discussions; Featured is the pinned ones out of the top list. */
export function useGroupThreads(groupId: string, sort: ThreadSort, filter: ThreadFilter) {
  const group = useGroup(groupId).data;
  const threads = useThreads(sort, group?.communityId ?? null, group !== undefined);
  const visible = (threads.data ?? []).filter((thread) => filter === "all" || thread.pinned);
  useWatchPosts(visible.map((thread) => thread.id));

  return {
    threads: visible,
    canReact: group?.joined ?? false,
    openThreadId: visible.find((thread) => !thread.pinned)?.id ?? null,
    loading: threads.isPending,
    empty: threads.isSuccess && visible.length === 0,
  };
}
