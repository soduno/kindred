import { useGroups } from "@/hooks/discussions/use-groups";
import { toGroupView } from "@/lib/discussions/group-view";
import type { Group } from "@/types/discussions";

function joinedGroups(groups: Group[]) {
  return groups.filter((group) => group.joined).map(toGroupView);
}

export function useMyGroups() {
  const groups = useGroups(joinedGroups);

  return {
    groups: groups.data ?? [],
    loading: groups.isPending,
    empty: groups.isSuccess && groups.data.length === 0,
  };
}
