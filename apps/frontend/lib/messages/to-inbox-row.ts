import type { InboxItem } from "@some/contracts";
import { previewOf } from "@/lib/messages/preview-of";
import { toPerson } from "@/lib/people/to-person";
import type { InboxRow } from "@/types/messages";

export function toInboxRow(item: InboxItem, myId: string | undefined): InboxRow {
  return {
    id: item.id,
    person: toPerson(item.otherUser),
    handle: item.otherUser.handle,
    online: item.online,
    unread: item.unread > 0,
    lastMessageId: item.lastMessage?.id ?? null,
    lastMessageAt: item.lastMessageAt,
    preview: previewOf(item.lastMessage, myId),
  };
}
