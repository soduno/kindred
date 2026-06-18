import { useGroups } from "@/hooks/discussions/use-groups";

/** One group by slug, out of the communities list (there are few, and the list is usually cached). */
export function useGroup(groupId: string) {
  const groups = useGroups((all) => all.find((group) => group.id === groupId));
  return { ...groups, isError: groups.isError || (groups.isSuccess && groups.data === undefined) };
}
