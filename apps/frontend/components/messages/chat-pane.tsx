"use client";

import { MessageBubble } from "@/components/messages/message-bubble";
import { Avatar } from "@/components/ui/avatar";
import { CompactLink } from "@/components/ui/compact-link";
import { IconButton } from "@/components/ui/icon-button";
import { InlineField } from "@/components/ui/inline-field";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useChatPane } from "@/hooks/messages/use-chat-pane";
import "@/scss/components/messages/chat-pane.scss";

export function ChatPane({ threadId }: { threadId: string }) {
  const chat = useChatPane(threadId);

  return (
    <section className="chat_pane" aria-label={chat.title}>
      <header className="chat_pane_head">
        {chat.person && <Avatar initials={chat.person.initials} tone={chat.person.tone} />}
        <div className="chat_pane_who">
          <p className="chat_pane_name">{chat.title}</p>
          <p className="chat_pane_status" data-online={chat.online}>
            {chat.status}
          </p>
        </div>
        {chat.profileHref && <CompactLink href={chat.profileHref}>View profile</CompactLink>}
      </header>
      <div className="chat_pane_messages">
        {chat.loading ? (
          <SkeletonList count={4} shape="row" label="Loading messages" />
        ) : (
          <>
            {chat.empty ? <p className="chat_pane_empty">{chat.emptyText}</p> : <p className="chat_pane_day">Today</p>}
            {chat.messages.map((message) => (
              <MessageBubble key={message.id} message={message} onReact={(kind) => chat.onReact(message, kind)} />
            ))}
          </>
        )}
      </div>
      <form className="chat_pane_composer" onSubmit={chat.onSubmit}>
        <InlineField
          label="Write a message"
          size="lg"
          placeholder={chat.placeholder}
          value={chat.draft}
          onChange={chat.onDraftChange}
        />
        <IconButton type="submit" icon="send" aria-label="Send" tone="brand" size="lg" disabled={chat.sendDisabled} />
      </form>
    </section>
  );
}
