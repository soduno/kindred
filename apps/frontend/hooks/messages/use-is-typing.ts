import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { TYPING_SHOWN_MS } from "@/constants/messages/messages.constants";
import { messagesKeys } from "@/lib/api/messages/messages.keys";

/**
 * Whether the other person in a conversation is typing. The live listener stores when the last
 * `typing` event came; it counts for a few seconds and then quietly expires.
 */
export function useIsTyping(conversationId: string): boolean {
  const typedAt = useQuery<number | null>({
    queryKey: messagesKeys.typing(conversationId),
    queryFn: () => null,
    enabled: false,
    initialData: null,
  }).data;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (typedAt === null) return;
    setNow(Date.now());
    const timer = setTimeout(() => setNow(Date.now()), TYPING_SHOWN_MS);
    return () => clearTimeout(timer);
  }, [typedAt]);

  return typedAt !== null && now - typedAt < TYPING_SHOWN_MS;
}
