import { useRef } from "react";
import { realtimeClient } from "@/config/api-client";
import { TYPING_SEND_MS } from "@/constants/messages/messages.constants";

/** Tells the other person I'm typing; at most once every few seconds while I keep typing. */
export function useSendTyping(conversationId: string) {
  const lastSent = useRef(0);

  return function sendTyping() {
    const now = Date.now();
    if (now - lastSent.current < TYPING_SEND_MS) return;
    lastSent.current = now;
    realtimeClient.send({ type: "typing", conversationId });
  };
}
