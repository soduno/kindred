import { type ChangeEvent, useState } from "react";
import { useChatFriends } from "@/hooks/messages/use-chat-friends";
import { useStartConversation } from "@/hooks/messages/use-start-conversation";

/** Pick someone you follow or who follows you, and open (or start) the conversation with them. */
export function useNewMessagePicker(onStarted: (conversationId: string) => void) {
  const friends = useChatFriends();
  const startConversation = useStartConversation();
  const [search, setSearch] = useState("");
  const needle = search.trim().toLowerCase().replace(/^@/, "");

  const people = (friends.data ?? [])
    .filter((friend) => friend.person.name.toLowerCase().includes(needle) || friend.handle.includes(needle))
    .map((friend) => ({ ...friend, id: friend.person.id }));

  return {
    search,
    people,
    loading: friends.isPending,
    empty: friends.isSuccess && people.length === 0,
    emptyText: needle ? "Nobody matches that name." : "Follow people to message them here.",
    busyId: startConversation.isPending ? (startConversation.variables ?? null) : null,
    onSearchChange: (event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value),
    onPick: (userId: string) =>
      startConversation.mutate(userId, { onSuccess: (conversation) => onStarted(conversation.id) }),
  };
}
