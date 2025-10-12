import type { MyStoryDto, PublicUser, StoryAudience, StoryBackground, StoryDto, StoryFont } from "@some/contracts";

export interface StoryRow {
  id: string;
  author_id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  body: string;
  background: StoryBackground;
  font: StoryFont;
  audience: StoryAudience;
  location: string | null;
  mention: string | null;
  media_id: string | null;
  has_poll: boolean;
  poll_yes: number;
  poll_no: number;
  my_vote: boolean | null;
  seen: boolean;
  created_at: Date;
  expires_at: Date;
}

export interface MyStoryRow {
  id: string;
  body: string;
  background: StoryBackground;
  mediaId: string | null;
  createdAt: Date;
  viewCount: number;
  reactionCount: number;
}

export function authorOf(row: StoryRow): PublicUser {
  return { id: row.author_id, handle: row.handle, displayName: row.display_name, avatarUrl: row.avatar_url };
}

/** Turns a media id into the URL the image is served from. */
export type MediaUrl = (mediaId: string) => string;

export function toStory(row: StoryRow, mediaUrl: MediaUrl): StoryDto {
  return {
    id: row.id,
    body: row.body,
    background: row.background,
    font: row.font,
    audience: row.audience,
    location: row.location,
    mention: row.mention,
    photoUrl: row.media_id ? mediaUrl(row.media_id) : null,
    poll: row.has_poll ? { yes: row.poll_yes, no: row.poll_no, myVote: row.my_vote } : null,
    seen: row.seen,
    createdAt: row.created_at.toISOString(),
    expiresAt: row.expires_at.toISOString(),
  };
}

export function toMyStory({ mediaId, ...row }: MyStoryRow, mediaUrl: MediaUrl): MyStoryDto {
  return { ...row, photoUrl: mediaId ? mediaUrl(mediaId) : null, createdAt: row.createdAt.toISOString() };
}
