import { useGroups } from "@/hooks/discussions/use-groups";
import { useMarkGroupsRead } from "@/hooks/discussions/use-mark-groups-read";
import { useThreads } from "@/hooks/discussions/use-threads";
import { useWatchPosts } from "@/hooks/realtime/use-watch-posts";
import { useMe } from "@/hooks/shell/use-me";
import { groupHref, toGroupView } from "@/lib/discussions/group-view";
import type { Group } from "@/types/discussions";

function joinedGroups(groups: Group[]) {
  return groups.filter((group) => group.joined).map(toGroupView);
}

/** The newest discussions from the groups I've joined. */
export function useHubFeed() {
  const joined = useGroups(joinedGroups).data ?? [];
  const threads = useThreads("joined", null);
  const me = useMe().data;
  useMarkGroupsRead(threads.isSuccess);
  useWatchPosts((threads.data ?? []).map((thread) => thread.id));
  const firstGroup = joined[0];

  return {
    joined,
    initials: me?.initials ?? "",
    tone: me?.tone,
    startHref: firstGroup ? groupHref(firstGroup.id) : null,
    threads: threads.data ?? [],
    loading: threads.isPending,
    empty: threads.isSuccess && threads.data.length === 0,
  };
}
