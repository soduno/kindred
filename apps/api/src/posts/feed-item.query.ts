import type { FeedItem, ReactionCounts, ReactionKind } from "@some/contracts";
import { Prisma } from "@some/db";

/** One post as a card needs it: the author, the reaction counts and my own reaction, in one row. */
export interface FeedItemRow {
  id: string;
  author_id: string;
  wall_owner_id: string | null;
  reply_to_id: string | null;
  title: string | null;
  body: string;
  reply_count: number;
  repost_count: number;
  reaction_total: number;
  created_at: Date;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  reactions: ReactionCounts;
  my_reaction: ReactionKind | null;
  author_followed: boolean;
}

export type PostOrder = "latest" | "top";

export function selectFeedItems(viewerId: string): Prisma.Sql {
  return Prisma.sql`
    SELECT p.id, p.author_id, p.wall_owner_id, p.reply_to_id, p.title, p.body,
           p.reply_count, p.repost_count, p.reaction_total, p.created_at,
           u.handle, u.display_name, u.avatar_url,
           COALESCE(
             (SELECT jsonb_object_agg(c.kind, c.count)
                FROM post_reaction_counts c
               WHERE c.post_id = p.id AND c.count > 0),
             '{}'::jsonb
           ) AS reactions,
           (SELECT r.kind::text FROM reactions r WHERE r.post_id = p.id AND r.user_id = ${viewerId}::uuid) AS my_reaction,
           EXISTS (
             SELECT 1 FROM follows f WHERE f.follower_id = ${viewerId}::uuid AND f.followee_id = p.author_id
           ) AS author_followed
      FROM posts p
      JOIN users u ON u.id = p.author_id`;
}

/**
 * A private account's posts are only seen by the account itself and its followers. Discussions are
 * public to the community, whoever wrote them.
 */
export function visibleTo(viewerId: string): Prisma.Sql {
  return Prisma.sql`(
    NOT u.is_private
    OR p.community_id IS NOT NULL
    OR p.author_id = ${viewerId}::uuid
    OR EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = ${viewerId}::uuid AND f.followee_id = p.author_id)
  )`;
}

/**
 * Keyset pagination for both orders. "top" pages on (reaction_total, id), looking up the cursor
 * post's total, so the cursor can stay a plain post id.
 */
export function pageAfter(order: PostOrder, cursor: string | undefined): { after: Prisma.Sql; orderBy: Prisma.Sql } {
  if (order === "top") {
    return {
      after: cursor
        ? Prisma.sql`AND (p.reaction_total, p.id) < ((SELECT reaction_total FROM posts WHERE id = ${cursor}::uuid), ${cursor}::uuid)`
        : Prisma.empty,
      orderBy: Prisma.sql`ORDER BY p.reaction_total DESC, p.id DESC`,
    };
  }
  return {
    after: cursor ? Prisma.sql`AND p.id < ${cursor}::uuid` : Prisma.empty,
    orderBy: Prisma.sql`ORDER BY p.id DESC`,
  };
}

export function toFeedItem(row: FeedItemRow, reason: string | null = null): FeedItem {
  return {
    id: row.id,
    authorId: row.author_id,
    wallOwnerId: row.wall_owner_id,
    replyToId: row.reply_to_id,
    title: row.title,
    body: row.body,
    replyCount: row.reply_count,
    repostCount: row.repost_count,
    reactionTotal: row.reaction_total,
    reactions: row.reactions,
    myReaction: row.my_reaction,
    createdAt: row.created_at.toISOString(),
    author: {
      id: row.author_id,
      handle: row.handle,
      displayName: row.display_name,
      avatarUrl: row.avatar_url,
    },
    reason,
  };
}
