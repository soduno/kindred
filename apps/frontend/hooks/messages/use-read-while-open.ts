import { useEffect } from "react";
import { useMarkThreadRead } from "@/hooks/messages/use-mark-thread-read";
import type { ChatMessage } from "@/types/messages";

/** While a chat is on screen, their newest message counts as read as soon as it arrives. */
export function useReadWhileOpen(conversationId: string, messages: ChatMessage[] | undefined) {
  const { mutate: markRead } = useMarkThreadRead();
  const last = messages?.at(-1);
  const unreadId = last && last.from === "them" ? last.id : null;

  useEffect(() => {
    if (unreadId) markRead({ conversationId, messageId: unreadId });
  }, [conversationId, unreadId, markRead]);
}
