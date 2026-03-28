import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useSession } from "@/hooks/auth/use-session";
import { fetchChatFriends } from "@/lib/api/messages/messages.api";
import { messagesKeys } from "@/lib/api/messages/messages.keys";
import { toChatFriend } from "@/lib/messages/to-chat-friend";

export function useChatFriends() {
  const client = useApi();
  const myId = useSession()?.user.id;
  return useQuery({
    queryKey: messagesKeys.friends(),
    queryFn: async () => (await fetchChatFriends(client)).map((friend) => toChatFriend(friend, myId)),
  });
}
