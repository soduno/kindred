import { type ChangeEvent, useState } from "react";
import { HUB_TABS } from "@/constants/discussions/discussions.constants";
import { useGroups } from "@/hooks/discussions/use-groups";
import type { Group, GroupCategory, HubTab } from "@/types/discussions";

function newPostsInJoined(groups: Group[]): number {
  return groups.filter((group) => group.joined).reduce((sum, group) => sum + group.newPosts, 0);
}

export function useDiscussionsPage() {
  const [tab, setTab] = useState<HubTab>("feed");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<GroupCategory | "all">("all");
  const [createOpen, setCreateOpen] = useState(false);
  const newPosts = useGroups(newPostsInJoined).data ?? 0;

  function changeSearch(event: ChangeEvent<HTMLInputElement>) {
    setSearch(event.target.value);
    if (event.target.value) setTab("discover");
  }

  return {
    tab,
    tabs: HUB_TABS.map((item) => ({ ...item, badge: item.id === "feed" ? newPosts : 0 })),
    search,
    category,
    onTabChange: setTab,
    onSearchChange: changeSearch,
    onCategoryChange: setCategory,
    onShowMine: () => setTab("mine"),
    createOpen,
    onOpenCreate: () => setCreateOpen(true),
    onCloseCreate: () => setCreateOpen(false),
  };
}
