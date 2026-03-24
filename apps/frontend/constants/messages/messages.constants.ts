import type { IconName } from "@/components/ui/icon.constants";
import type { MessageReactionKind } from "@/types/messages";

export const MESSAGES_PATH = "/messages";

export const MESSAGE_REACTIONS: { kind: MessageReactionKind; icon: IconName; label: string }[] = [
  { kind: "love", icon: "heart", label: "Love" },
  { kind: "dislike", icon: "thumbs-down", label: "Dislike" },
];
export const MESSAGE_WITH_PARAM = "with";
/** Send "typing" at most this often while typing, and show it this long after the last one. */
export const TYPING_SEND_MS = 3_000;
export const TYPING_SHOWN_MS = 5_000;

export function messageHref(userId: string): string {
  return `${MESSAGES_PATH}?${MESSAGE_WITH_PARAM}=${encodeURIComponent(userId)}`;
}
