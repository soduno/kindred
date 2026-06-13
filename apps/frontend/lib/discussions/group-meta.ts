import { GROUP_CATEGORIES } from "@/constants/discussions/discussions.constants";
import { formatCompact } from "@/lib/format/format-compact";
import type { Group } from "@/types/discussions";

export function topicLabel(group: Group): string {
  return GROUP_CATEGORIES.find((category) => category.id === group.category)?.label ?? "";
}

/** "Tech · 1.2K members" */
export function groupMeta(group: Group): string {
  return `${topicLabel(group)} · ${formatCompact(group.memberCount)} members`;
}

/** "3 new discussions", or the meta line when nothing is new. */
export function groupActivity(group: Group): string {
  if (group.newPosts === 0) return groupMeta(group);
  return group.newPosts === 1 ? "1 new discussion" : `${group.newPosts} new discussions`;
}
