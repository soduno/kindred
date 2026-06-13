import { DISCUSSIONS_PATH } from "@/constants/discussions/discussions.constants";
import { groupActivity, groupMeta } from "@/lib/discussions/group-meta";
import { membership } from "@/lib/discussions/membership";
import type { Group } from "@/types/discussions";

export function groupHref(groupId: string): string {
  return `${DISCUSSIONS_PATH}/${groupId}`;
}

/** A group plus the labels every group list renders. */
export function toGroupView(group: Group) {
  return {
    ...group,
    href: groupHref(group.id),
    meta: groupMeta(group),
    membership: membership(group),
    hasNews: group.newPosts > 0,
    lastText: groupActivity(group),
  };
}

export type GroupView = ReturnType<typeof toGroupView>;
