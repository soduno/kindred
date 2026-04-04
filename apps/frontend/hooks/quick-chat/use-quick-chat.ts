import { usePathname } from "next/navigation";
import { type ChangeEvent, useState } from "react";
import {
  MAX_CHAT_WINDOWS,
  MESSAGES_PATH,
  QUICK_CHAT_FILTERS,
  type QuickChatFilter,
} from "@/constants/quick-chat/quick-chat.constants";
import { useChatFriends } from "@/hooks/messages/use-chat-friends";
import { useStartConversation } from "@/hooks/messages/use-start-conversation";
import type { ChatFriend } from "@/types/messages";

function matchesFilter(friend: ChatFriend, filter: QuickChatFilter): boolean {
  if (filter === "online") return friend.online;
  if (filter === "unread") return friend.unread;
  return true;
}

/** Open chat windows, by conversation id, newest first. */
function withWindow(windows: string[], conversationId: string): string[] {
  return [conversationId, ...windows.filter((id) => id !== conversationId)].slice(0, MAX_CHAT_WINDOWS);
}

export function useQuickChat() {
  const pathname = usePathname();
  const friends = useChatFriends().data ?? [];
  const startChat = useStartConversation();
  const [listOpen, setListOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<QuickChatFilter>("all");
  const [windows, setWindows] = useState<string[]>([]);
  const needle = search.trim().toLowerCase();

  function open(friend: ChatFriend) {
    if (friend.conversationId) {
      const conversationId = friend.conversationId;
      setWindows((current) => withWindow(current, conversationId));
      return;
    }
    startChat.mutate(friend.person.id, {
      onSuccess: (conversation) => setWindows((current) => withWindow(current, conversation.id)),
    });
  }

  return {
    hidden: pathname === MESSAGES_PATH,
    listOpen,
    search,
    filter,
    filters: QUICK_CHAT_FILTERS,
    onlineLabel: `${friends.filter((friend) => friend.online).length} online`,
    unreadCount: friends.filter((friend) => friend.unread).length,
    friends: friends
      .filter((friend) => friend.person.name.toLowerCase().includes(needle))
      .filter((friend) => matchesFilter(friend, filter))
      .map((friend) => ({
        ...friend,
        active: friend.conversationId !== null && windows.includes(friend.conversationId),
      })),
    windows,
    messagesHref: MESSAGES_PATH,
    onToggleList: () => setListOpen((value) => !value),
    onSearchChange: (event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value),
    onFilterChange: setFilter,
    onOpen: open,
    onClose: (conversationId: string) => setWindows((current) => current.filter((id) => id !== conversationId)),
  };
}
