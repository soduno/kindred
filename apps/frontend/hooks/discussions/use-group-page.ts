import { useState } from "react";
import { FEATURED_EMPTY, GROUP_TABS, THREAD_SORTS } from "@/constants/discussions/discussions.constants";
import { useGroup } from "@/hooks/discussions/use-group";
import type { GroupTab, ThreadSort } from "@/types/discussions";

export function useGroupPage(groupId: string) {
  const group = useGroup(groupId);
  const [tab, setTab] = useState<GroupTab>("discussion");
  const [sort, setSort] = useState<ThreadSort>("trending");
  const joined = group.data?.joined ?? false;

  return {
    loading: group.isPending,
    missing: group.isError,
    showComposer: tab === "discussion" && !group.isPending && joined,
    showJoinBanner: !group.isPending && !group.isError && !joined,
    tab,
    tabs: GROUP_TABS,
    sort,
    sorts: THREAD_SORTS,
    featuredEmpty: FEATURED_EMPTY,
    onTabChange: setTab,
    onSortChange: setSort,
  };
}
