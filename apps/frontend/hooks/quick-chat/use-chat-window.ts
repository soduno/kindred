import { type ChangeEvent, type FormEvent, useState } from "react";
import { MESSAGES_PATH } from "@/constants/quick-chat/quick-chat.constants";
import { useChatFriends } from "@/hooks/messages/use-chat-friends";
import { useIsTyping } from "@/hooks/messages/use-is-typing";
import { useReadWhileOpen } from "@/hooks/messages/use-read-while-open";
import { useSendMessage } from "@/hooks/messages/use-send-message";
import { useSendTyping } from "@/hooks/messages/use-send-typing";
import { useThread } from "@/hooks/messages/use-thread";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import type { ChatFriend } from "@/types/messages";

function statusOf(friend: ChatFriend | undefined, typing: boolean): string {
  if (typing) return "Typing…";
  if (friend?.online) return "Active now";
  return friend?.lastSeenAt ? `Last seen ${formatTimeAgo(friend.lastSeenAt)} ago` : "Offline";
}

export function useChatWindow(conversationId: string) {
  const thread = useThread(conversationId);
  const friend = useChatFriends().data?.find((candidate) => candidate.conversationId === conversationId);
  const sendMessage = useSendMessage(conversationId);
  const sendTyping = useSendTyping(conversationId);
  const typing = useIsTyping(conversationId);
  const [expanded, setExpanded] = useState(true);
  const [draft, setDraft] = useState("");
  useReadWhileOpen(conversationId, expanded ? thread.data : undefined);
  const text = draft.trim();
  const person = friend?.person;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text) return;
    sendMessage.mutate(text);
    setDraft("");
  }

  return {
    person,
    name: person?.name ?? "",
    label: `Chat with ${person?.name ?? ""}`,
    inputLabel: `Message ${person?.name ?? ""}`,
    online: friend?.online ?? false,
    status: statusOf(friend, typing),
    messages: thread.data ?? [],
    loading: thread.isPending,
    expanded,
    toggleLabel: expanded ? "Minimize" : "Expand",
    messagesHref: MESSAGES_PATH,
    draft,
    sendDisabled: text === "",
    onToggle: () => setExpanded((value) => !value),
    onDraftChange: (event: ChangeEvent<HTMLInputElement>) => {
      setDraft(event.target.value);
      if (event.target.value) sendTyping();
    },
    onSubmit: submit,
  };
}
