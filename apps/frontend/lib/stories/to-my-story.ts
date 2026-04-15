import type { MyStoryDto } from "@some/contracts";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import { BACKGROUND_FROM_API } from "@/lib/stories/story-codes";
import type { MyStory } from "@/types/stories";

const TITLE_LENGTH = 32;

function countLabel(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export function toMyStory(story: MyStoryDto): MyStory {
  return {
    id: story.id,
    title: story.body.slice(0, TITLE_LENGTH) || "Photo",
    background: BACKGROUND_FROM_API[story.background],
    meta: [
      `${formatTimeAgo(story.createdAt)} ago`,
      countLabel(story.viewCount, "viewer"),
      countLabel(story.reactionCount, "reaction"),
    ].join(" · "),
  };
}
