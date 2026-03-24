import type { MessageDto } from "@some/contracts";

/** "You: see you there" for my own last message, the text alone for theirs. */
export function previewOf(message: MessageDto | null, myId: string | undefined): string {
  if (!message) return "";
  return message.senderId === myId ? `You: ${message.body}` : message.body;
}
