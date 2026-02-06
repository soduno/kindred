import type { IconName } from "@/components/ui/icon.constants";
import type { FeedTab, ReactionKind } from "@/types/feed";

export const FEED_TABS: { id: FeedTab; label: string }[] = [
  { id: "following", label: "Following" },
  { id: "for-you", label: "For you" },
];

export const REACTIONS: { kind: ReactionKind; icon: IconName; label: string }[] = [
  { kind: "love", icon: "heart", label: "Love" },
  { kind: "dislike", icon: "thumbs-down", label: "Dislike" },
  { kind: "haha", icon: "smile", label: "Haha" },
  { kind: "fire", icon: "flame", label: "Fire" },
  { kind: "wow", icon: "wow", label: "Wow" },
  { kind: "sad", icon: "sad", label: "Sad" },
];

/** Always shown under a post; the rest appear on hover or once someone has used them. */
export const PINNED_REACTIONS: ReactionKind[] = ["love", "dislike"];

export const POST_BODY_MAX = 5000;
export const MORNING_ENDS_AT_HOUR = 12;
export const AFTERNOON_ENDS_AT_HOUR = 18;
