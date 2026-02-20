import type { StoryGroupDto } from "@some/contracts";
import { initialsOf } from "@/lib/people/initials-of";
import { toneFor } from "@/lib/people/tone-for";
import type { StoryPreview } from "@/types/feed";

const MY_STORY_ID = "me";

/** My own group is "You" and opens the composer; everyone else's opens the viewer at them. */
export function toStoryPreview(group: StoryGroupDto, myId: string | undefined): StoryPreview {
  const mine = group.user.id === myId;
  return {
    id: mine ? MY_STORY_ID : group.user.id,
    name: mine ? "You" : (group.user.displayName.split(" ")[0] ?? group.user.displayName),
    initials: initialsOf(group.user.displayName),
    tone: toneFor(group.user.id),
    unseen: !mine && !group.seen,
  };
}
