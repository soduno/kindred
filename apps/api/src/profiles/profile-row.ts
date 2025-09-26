import type { PublicProfileDto, Relationship } from "@some/contracts";

export interface ProfileRow {
  id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  location: string | null;
  post_count: number;
  follower_count: number;
  following_count: number;
  is_private: boolean;
  following: boolean;
  requested: boolean;
  follows_you: boolean;
  can_post_on_wall: boolean;
}

function relationship(row: ProfileRow, viewerId: string): Relationship {
  if (row.id === viewerId) return "me";
  if (row.following) return "following";
  return row.requested ? "requested" : "none";
}

export function toPublicProfile(row: ProfileRow, viewerId: string): PublicProfileDto {
  const relation = relationship(row, viewerId);
  return {
    id: row.id,
    handle: row.handle,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    bio: row.bio,
    location: row.location,
    postCount: row.post_count,
    followerCount: row.follower_count,
    followingCount: row.following_count,
    isPrivate: row.is_private,
    relationship: relation,
    followsYou: row.follows_you,
    locked: row.is_private && relation !== "me" && relation !== "following",
    canPostOnWall: row.can_post_on_wall,
  };
}
