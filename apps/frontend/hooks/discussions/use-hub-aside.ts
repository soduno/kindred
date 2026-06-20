import { SUGGESTED_GROUP_COUNT } from "@/constants/discussions/discussions.constants";
import { useGroups } from "@/hooks/discussions/use-groups";
import { useToggleMembership } from "@/hooks/discussions/use-toggle-membership";
import { toGroupView } from "@/lib/discussions/group-view";
import { formatCompact } from "@/lib/format/format-compact";
import type { Group } from "@/types/discussions";

export function useHubAside() {
  const groups = useGroups();
  const toggleMembership = useToggleMembership();
  const all = (groups.data ?? []).map(toGroupView);

  const suggested = all
    .filter((group) => !group.joined)
    .slice(0, SUGGESTED_GROUP_COUNT)
    .map((group) => ({ ...group, membersLabel: `${formatCompact(group.memberCount)} members` }));

  return {
    loading: groups.isPending,
    mine: all.filter((group) => group.joined),
    suggested,
    onToggleMembership: (group: Group) => toggleMembership.mutate(group),
  };
}
