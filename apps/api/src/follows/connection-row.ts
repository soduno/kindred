import type { ConnectionDto, PublicUser } from "@some/contracts";

export interface ConnectionRow {
  id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  following: boolean;
  follows_me: boolean;
  mutual_count: number;
  requested: boolean;
  requested_at: Date | null;
}

export function toPublicUser(row: ConnectionRow): PublicUser {
  return { id: row.id, handle: row.handle, displayName: row.display_name, avatarUrl: row.avatar_url };
}

export function toConnection(row: ConnectionRow): ConnectionDto {
  return {
    user: toPublicUser(row),
    // Presence isn't tracked yet.
    online: false,
    following: row.following,
    followsMe: row.follows_me,
    mutualCount: row.mutual_count,
    context: null,
    requestedAt: row.requested_at?.toISOString() ?? null,
  };
}
