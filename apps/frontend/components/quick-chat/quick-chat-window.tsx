"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { InlineField } from "@/components/ui/inline-field";
import { useChatWindow } from "@/hooks/quick-chat/use-chat-window";
import "@/scss/components/quick-chat/quick-chat-window.scss";

interface QuickChatWindowProps {
  threadId: string;
  onClose: (threadId: string) => void;
}

export function QuickChatWindow({ threadId, onClose }: QuickChatWindowProps) {
  const chat = useChatWindow(threadId);

  return (
    <section className="quick_chat_window" aria-label={chat.label} data-expanded={chat.expanded}>
      <header className="quick_chat_window_head">
        <button type="button" className="quick_chat_window_who" aria-expanded={chat.expanded} onClick={chat.onToggle}>
          {chat.person && (
            <Avatar initials={chat.person.initials} tone={chat.person.tone} size="mini" online={chat.online} />
          )}
          <span className="quick_chat_window_names">
            <span className="quick_chat_window_name">{chat.name}</span>
            <span className="quick_chat_window_status">{chat.status}</span>
          </span>
        </button>
        <Link className="quick_chat_window_icon" href={chat.messagesHref} aria-label="Open in Messages">
          <Icon name="external" size="sm" />
        </Link>
        <IconButton icon="minus" aria-label={chat.toggleLabel} onClick={chat.onToggle} />
        <IconButton icon="close" aria-label="Close chat" onClick={() => onClose(threadId)} />
      </header>
      {chat.expanded && (
        <>
          <div className="quick_chat_window_messages">
            <p className="quick_chat_window_day">Today</p>
            {chat.messages.map((message) => (
              <p key={message.id} className="quick_chat_window_bubble" data-from={message.from}>
                {message.text}
              </p>
            ))}
          </div>
          <form className="quick_chat_window_form" onSubmit={chat.onSubmit}>
            <InlineField
              label={chat.inputLabel}
              size="sm"
              placeholder="Aa"
              value={chat.draft}
              onChange={chat.onDraftChange}
            />
            <IconButton type="submit" icon="send" aria-label="Send" tone="brand" disabled={chat.sendDisabled} />
          </form>
        </>
      )}
    </section>
  );
}
