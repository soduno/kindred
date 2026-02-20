import type { CommunityDto } from "@some/contracts";
import { initialsOf } from "@/lib/people/initials-of";
import type { GroupActivity } from "@/types/feed";

function activityOf(community: CommunityDto): string {
  if (community.unread === 0) return `${community.memberCount} members`;
  return community.unread === 1 ? "1 new discussion" : `${community.unread} new discussions`;
}

/** Group pages are addressed by slug. */
export function toGroupActivity(community: CommunityDto): GroupActivity {
  return {
    id: community.slug,
    name: community.name,
    initials: initialsOf(community.name),
    activity: activityOf(community),
  };
}
