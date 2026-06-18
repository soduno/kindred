import type { MenuItem } from "@/components/ui/menu-button";
import { DISCUSSIONS_PATH } from "@/constants/discussions/discussions.constants";
import { useGroup } from "@/hooks/discussions/use-group";
import { useToggleMembership } from "@/hooks/discussions/use-toggle-membership";
import { topicLabel } from "@/lib/discussions/group-meta";
import { groupHref } from "@/lib/discussions/group-view";
import { membership } from "@/lib/discussions/membership";
import { copyLink } from "@/lib/dom/copy-link";
import { formatCount } from "@/lib/format/format-count";

export function useGroupHeader(groupId: string) {
  const group = useGroup(groupId).data;
  const toggleMembership = useToggleMembership();
  const state = group ? membership(group) : null;

  function toggle() {
    if (group) toggleMembership.mutate(group);
  }

  const menuItems: MenuItem[] = [
    { id: "copy", label: "Copy link", icon: "link", onSelect: () => void copyLink(groupHref(groupId)) },
  ];
  if (group?.joined) {
    menuItems.push({ id: "leave", label: "Leave group", icon: "log-out", danger: true, onSelect: toggle });
  }

  return {
    backHref: DISCUSSIONS_PATH,
    group,
    topic: group ? topicLabel(group) : "",
    bannerTitle: "You're looking at a public group",
    bannerHint: "Anyone can read along. Join to post, react and comment.",
    memberCount: formatCount(group?.memberCount ?? 0),
    membershipLabel: state?.label ?? "",
    membershipActive: state?.active ?? false,
    membershipIcon: state?.active ? ("check" as const) : ("plus" as const),
    busy: toggleMembership.isPending,
    menuItems,
    onToggleMembership: toggle,
  };
}
