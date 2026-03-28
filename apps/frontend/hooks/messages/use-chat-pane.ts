import { type ChangeEvent, type FormEvent, useState } from "react";
import { useSession } from "@/hooks/auth/use-session";
import { useInbox } from "@/hooks/messages/use-inbox";
import { useIsTyping } from "@/hooks/messages/use-is-typing";
import { useReactToMessage } from "@/hooks/messages/use-react-to-message";
import { useReadWhileOpen } from "@/hooks/messages/use-read-while-open";
import { useSendMessage } from "@/hooks/messages/use-send-message";
import { useSendTyping } from "@/hooks/messages/use-send-typing";
import { useThread } from "@/hooks/messages/use-thread";
import { type MessageView, toMessageView } from "@/lib/messages/to-message-view";
import { handleHref } from "@/lib/profiles/handle-href";
import type { MessageReactionKind } from "@/types/messages";

export function useChatPane(conversationId: string) {
  const thread = useThread(conversationId);
  const row = useInbox((rows) => rows.find((candidate) => candidate.id === conversationId)).data;
  const sendMessage = useSendMessage(conversationId);
  const sendTyping = useSendTyping(conversationId);
  const react = useReactToMessage(conversationId);
  const myId = useSession()?.user.id;
  const typing = useIsTyping(conversationId);
  const [draft, setDraft] = useState("");
  useReadWhileOpen(conversationId, thread.data);
  const text = draft.trim();
  const person = row?.person;
  const firstName = person?.name.split(" ")[0];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text) return;
    sendMessage.mutate(text);
    setDraft("");
  }

  return {
    loading: thread.isPending,
    person,
    title: person?.name ?? "Conversation",
    profileHref: row ? handleHref(row.handle) : null,
    online: row?.online ?? false,
    status: typing ? "Typing…" : row?.online ? "Active now" : "Offline",
    messages: (thread.data ?? []).map((message) => toMessageView(message, myId)),
    empty: thread.isSuccess && thread.data.length === 0,
    emptyText: firstName ? `No messages yet. Say hi to ${firstName}.` : "No messages yet.",
    draft,
    placeholder: firstName ? `Message ${firstName}…` : "Write a message…",
    sendDisabled: text === "",
    onDraftChange: (event: ChangeEvent<HTMLInputElement>) => {
      setDraft(event.target.value);
      if (event.target.value) sendTyping();
    },
    onSubmit: submit,
    /** Choosing my current reaction again takes it away. */
    onReact: (message: MessageView, kind: MessageReactionKind) => {
      const mine = message.reactionCounts.find((reaction) => reaction.mine)?.kind;
      react.mutate({ message, kind: mine === kind ? null : kind });
    },
  };
}
