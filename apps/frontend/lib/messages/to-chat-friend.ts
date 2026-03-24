import type { ChatFriendDto } from "@some/contracts";
import { previewOf } from "@/lib/messages/preview-of";
import { toPerson } from "@/lib/people/to-person";
import type { ChatFriend } from "@/types/messages";

export function toChatFriend(friend: ChatFriendDto, myId: string | undefined): ChatFriend {
  return {
    person: toPerson(friend.user),
    handle: friend.user.handle,
    online: friend.online,
    lastSeenAt: friend.lastSeenAt,
    conversationId: friend.conversationId,
    unread: friend.unread > 0,
    preview: previewOf(friend.lastMessage, myId),
  };
}
