import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { MESSAGE_WITH_PARAM } from "@/constants/messages/messages.constants";
import { useInbox } from "@/hooks/messages/use-inbox";
import type { InboxRow } from "@/types/messages";

/** The conversation to open first: the one with `?with=<userId>` when given, otherwise the newest. */
function initialConversationId(rows: InboxRow[], withUserId: string | null): string | undefined {
  const requested = withUserId ? rows.find((row) => row.person.id === withUserId) : undefined;
  return requested?.id ?? rows[0]?.id;
}

/** Opening a conversation marks it read through the chat pane (useReadWhileOpen). */
export function useMessagesPage() {
  const withUserId = useSearchParams().get(MESSAGE_WITH_PARAM);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const startId = useInbox((rows) => initialConversationId(rows, withUserId)).data;

  return {
    selectedId: chosenId ?? startId ?? null,
    onSelectThread: setChosenId,
  };
}
