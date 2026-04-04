"use client";

import Link from "next/link";
import { QuickChatWindow } from "@/components/quick-chat/quick-chat-window";
import { Avatar } from "@/components/ui/avatar";
import { FilterChips } from "@/components/ui/filter-chips";
import { Icon } from "@/components/ui/icon";
import { SearchField } from "@/components/ui/search-field";
import { useQuickChat } from "@/hooks/quick-chat/use-quick-chat";
import "@/scss/components/quick-chat/quick-chat.scss";

export function QuickChat() {
  const chat = useQuickChat();

  if (chat.hidden) {
    return null;
  }

  return (
    <div className="quick_chat">
      <section className="quick_chat_panel" aria-label="Quick chat">
        <button
          type="button"
          className="quick_chat_toggle"
          aria-expanded={chat.listOpen}
          aria-controls="quick-chat-list"
          onClick={chat.onToggleList}
        >
          <span className="quick_chat_live" />
          <span className="quick_chat_title">Chat</span>
          <span className="quick_chat_online">{chat.onlineLabel}</span>
          {chat.unreadCount > 0 && <span className="quick_chat_count">{chat.unreadCount}</span>}
          <span className="quick_chat_chevron" data-open={chat.listOpen}>
            <Icon name="chevron-up" size="sm" />
          </span>
        </button>
        {chat.listOpen && (
          <div id="quick-chat-list" className="quick_chat_list">
            <SearchField
              label="Search friends"
              placeholder="Search friends"
              value={chat.search}
              onChange={chat.onSearchChange}
            />
            <FilterChips
              label="Filter friends"
              chips={chat.filters}
              selected={chat.filter}
              onSelect={chat.onFilterChange}
            />
            <div className="quick_chat_friends">
              {chat.friends.length === 0 && <p className="quick_chat_empty">No friends match.</p>}
              {chat.friends.map((friend) => (
                <button
                  key={friend.person.id}
                  type="button"
                  className="quick_chat_friend"
                  aria-current={friend.active ? "true" : undefined}
                  onClick={() => chat.onOpen(friend)}
                >
                  <Avatar
                    initials={friend.person.initials}
                    tone={friend.person.tone}
                    size="xs"
                    online={friend.online}
                  />
                  <span className="quick_chat_friend_text">
                    <span className="quick_chat_friend_name">{friend.person.name}</span>
                    <span className="quick_chat_friend_preview" data-unread={friend.unread}>
                      {friend.preview}
                    </span>
                  </span>
                  {friend.unread && <span className="quick_chat_dot" role="img" aria-label="Unread" />}
                </button>
              ))}
            </div>
            <Link className="quick_chat_all" href={chat.messagesHref}>
              Open Messages
            </Link>
          </div>
        )}
      </section>
      {chat.windows.map((threadId) => (
        <QuickChatWindow key={threadId} threadId={threadId} onClose={chat.onClose} />
      ))}
    </div>
  );
}
