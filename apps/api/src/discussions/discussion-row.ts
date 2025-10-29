import type { CommunityDto, DiscussionDto, DiscussionTopic, ReactionKind } from "@some/contracts";

export interface DiscussionRow {
  id: string;
  title: string;
  excerpt: string;
  pinned: boolean;
  vote_count: number;
  my_reaction: ReactionKind | null;
  reply_count: number;
  last_reply_at: Date | null;
  created_at: Date;
  community_id: string;
  community_slug: string;
  community_name: string;
  topic: DiscussionTopic;
  author_id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
}

export interface CommunityRow {
  id: string;
  slug: string;
  name: string;
  topic: DiscussionTopic;
  description: string;
  member_count: number;
  joined: boolean;
  unread: number;
}

export function toDiscussion(row: DiscussionRow): DiscussionDto {
  return {
    id: row.id,
    community: { id: row.community_id, slug: row.community_slug, name: row.community_name },
    topic: row.topic,
    author: { id: row.author_id, handle: row.handle, displayName: row.display_name, avatarUrl: row.avatar_url },
    title: row.title,
    excerpt: row.excerpt,
    pinned: row.pinned,
    voteCount: row.vote_count,
    myReaction: row.my_reaction,
    replyCount: row.reply_count,
    lastReplyAt: row.last_reply_at?.toISOString() ?? null,
    createdAt: row.created_at.toISOString(),
  };
}

export function toCommunity(row: CommunityRow): CommunityDto {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    topic: row.topic,
    description: row.description,
    memberCount: row.member_count,
    joined: row.joined,
    unread: row.unread,
  };
}
