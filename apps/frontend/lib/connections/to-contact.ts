import type { ConnectionDto } from "@some/contracts";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import { toPerson } from "@/lib/people/to-person";
import type { Contact } from "@/types/connections";

function metaOf(connection: ConnectionDto): string {
  if (connection.requestedAt) return `Requested ${formatTimeAgo(connection.requestedAt)} ago`;
  if (connection.context) return connection.context;
  if (connection.followsMe && connection.following) return "Friends";
  if (connection.followsMe) return "Follows you";
  return connection.mutualCount === 1 ? "1 mutual" : `${connection.mutualCount} mutual`;
}

export function toContact(connection: ConnectionDto): Contact {
  return {
    ...toPerson(connection.user),
    handle: connection.user.handle,
    online: connection.online,
    following: connection.following,
    meta: metaOf(connection),
  };
}
