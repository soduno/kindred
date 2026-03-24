import type { ChatMessage } from "@/types/messages";

/** Adds a message at the end once: my own sent message also comes back over the socket. */
export function appendMessage(messages: ChatMessage[] | undefined, message: ChatMessage): ChatMessage[] | undefined {
  if (!messages || messages.some((existing) => existing.id === message.id)) return messages;
  return [...messages, message];
}
