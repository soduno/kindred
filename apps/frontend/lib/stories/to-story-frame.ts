import type { StoryDto } from "@some/contracts";
import { POLL_OPTIONS } from "@/constants/stories/stories.constants";
import { BACKGROUND_FROM_API } from "@/lib/stories/story-codes";
import type { StoryFrame, StoryKind } from "@/types/stories";

function kindOf(story: StoryDto): StoryKind {
  if (story.poll) return "poll";
  return story.photoUrl ? "photo" : "text";
}

function myVoteOf(story: StoryDto): number | null {
  if (!story.poll || story.poll.myVote === null) return null;
  return story.poll.myVote ? 0 : 1;
}

export function toStoryFrame(story: StoryDto): StoryFrame {
  return {
    id: story.id,
    kind: kindOf(story),
    background: BACKGROUND_FROM_API[story.background],
    font: story.font,
    text: story.body,
    imageUrl: story.photoUrl,
    options: story.poll ? POLL_OPTIONS : [],
    votes: story.poll ? [story.poll.yes, story.poll.no] : [],
    myVote: myVoteOf(story),
    badges: [story.location, story.mention ? `@${story.mention}` : null].filter((badge) => badge !== null),
    createdAt: story.createdAt,
    seen: story.seen,
  };
}
