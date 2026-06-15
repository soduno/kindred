import type { CommunityDto } from "@some/contracts";
import { GROUP_LOOK } from "@/constants/discussions/discussions.constants";
import { initialsOf } from "@/lib/people/initials-of";
import { toneFor } from "@/lib/people/tone-for";
import type { Group } from "@/types/discussions";

export function toGroup(community: CommunityDto): Group {
  const look = GROUP_LOOK[community.topic];
  return {
    id: community.slug,
    communityId: community.id,
    name: community.name,
    shortName: community.name.split(" ")[0] ?? community.name,
    initials: initialsOf(community.name),
    tone: toneFor(community.id),
    cover: look.cover,
    coverIcon: look.icon,
    category: community.topic,
    memberCount: community.memberCount,
    about: community.description,
    newPosts: community.unread,
    joined: community.joined,
  };
}
