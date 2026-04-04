"use client";

import { ChatPane } from "@/components/messages/chat-pane";
import { InboxPane } from "@/components/messages/inbox-pane";
import { useMessagesPage } from "@/hooks/messages/use-messages-page";
import "@/scss/components/messages/messages-page.scss";

export function MessagesPage() {
  const page = useMessagesPage();

  return (
    <main className="messages_page">
      <InboxPane selectedId={page.selectedId} onSelect={page.onSelectThread} />
      {page.selectedId ? (
        <ChatPane key={page.selectedId} threadId={page.selectedId} />
      ) : (
        <p className="messages_page_empty">Pick a conversation to start chatting.</p>
      )}
    </main>
  );
}
