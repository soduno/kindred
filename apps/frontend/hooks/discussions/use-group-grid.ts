import { GROUP_CATEGORIES } from "@/constants/discussions/discussions.constants";
import { useGroups } from "@/hooks/discussions/use-groups";
import { useToggleMembership } from "@/hooks/discussions/use-toggle-membership";
import { toGroupView } from "@/lib/discussions/group-view";
import type { Group, GroupCategory } from "@/types/discussions";

export function useGroupGrid(search: string, category: GroupCategory | "all") {
  const groups = useGroups();
  const toggleMembership = useToggleMembership();
  const needle = search.trim().toLowerCase();

  const matching = (groups.data ?? [])
    .filter((group) => category === "all" || group.category === category)
    .filter((group) => group.name.toLowerCase().includes(needle))
    .map(toGroupView);

  return {
    categories: GROUP_CATEGORIES,
    groups: matching,
    loading: groups.isPending,
    empty: groups.isSuccess && matching.length === 0,
    onToggleMembership: (group: Group) => toggleMembership.mutate(group),
  };
}
