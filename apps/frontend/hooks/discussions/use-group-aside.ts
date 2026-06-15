import type { IconName } from "@/components/ui/icon.constants";
import { useGroup } from "@/hooks/discussions/use-group";
import { groupMeta, topicLabel } from "@/lib/discussions/group-meta";

interface GroupFact {
  icon: IconName;
  title: string;
  text: string;
}

/** What a group is about: its description and a few plain facts. */
export function useGroupAside(groupId: string) {
  const group = useGroup(groupId).data;

  const facts: GroupFact[] = group
    ? [
        { icon: "globe", title: "Public", text: "Anyone can read along. Members post, react and comment." },
        { icon: group.coverIcon, title: topicLabel(group), text: groupMeta(group) },
      ]
    : [];

  return {
    loading: !group,
    description: group?.about || "No description yet.",
    facts,
  };
}
