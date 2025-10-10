import type { ReactionKind } from "@some/contracts";

export const STORY_LIFETIME_MS = 24 * 60 * 60 * 1000;
/** Upper bound on stories loaded for the strip: people I follow times a handful each. */
export const STORY_FEED_LIMIT = 500;
export const STORY_VIEWERS_LIMIT = 100;

/** How a story reaction reads in the author's messages. */
export const REACTION_EMOJI: Record<ReactionKind, string> = {
  love: "❤️",
  haha: "😂",
  fire: "🔥",
  wow: "😮",
  sad: "😢",
  dislike: "👎",
};
