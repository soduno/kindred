import { Injectable } from "@nestjs/common";
import { Prisma } from "@some/db";
import { PrismaService } from "../infra/prisma.service.js";
import { type FeedItemRow, type PostOrder, pageAfter, selectFeedItems, visibleTo } from "./feed-item.query.js";

export interface NewPost {
  authorId: string;
  body: string;
  replyToId: string | null;
  /** Posts whose reply count goes up: the parent, and the thread's root post if that's another one. */
  repliedTo: string[];
}

@Injectable()
export class PostsRepository {
  constructor(private readonly db: PrismaService) {}

  async findVisible(postId: string, viewerId: string): Promise<FeedItemRow | null> {
    const rows = await this.db.$queryRaw<FeedItemRow[]>`
      ${selectFeedItems(viewerId)}
      WHERE p.id = ${postId}::uuid AND p.deleted_at IS NULL AND ${visibleTo(viewerId)}`;
    return rows[0] ?? null;
  }

  /** Who follows the author, to tell them about a new post; served by follows_followee_id_follower_id_idx. */
  async followerIds(authorId: string): Promise<string[]> {
    const rows = await this.db.follow.findMany({ where: { followeeId: authorId }, select: { followerId: true } });
    return rows.map((row) => row.followerId);
  }

  /** The post being answered, and what it answers itself, to keep threads one level deep. */
  findReplyTarget(postId: string) {
    return this.db.post.findFirst({
      where: { id: postId, deletedAt: null },
      select: { id: true, authorId: true, replyToId: true, replyTo: { select: { replyToId: true } } },
    });
  }

  /** Saves the post and moves the counters with it, in one transaction. Returns the new id. */
  async create(post: NewPost): Promise<string> {
    return this.db.$transaction(async (tx) => {
      const created = await tx.post.create({
        data: { authorId: post.authorId, body: post.body, replyToId: post.replyToId },
        select: { id: true },
      });

      if (post.replyToId) {
        await tx.post.updateMany({
          where: { id: { in: post.repliedTo } },
          data: { replyCount: { increment: 1 }, lastReplyAt: new Date() },
        });
      } else {
        // Only top-level posts count on the profile.
        await tx.user.update({ where: { id: post.authorId }, data: { postCount: { increment: 1 } } });
      }
      return created.id;
    });
  }

  /** One page of direct replies to a post. Fetches limit + 1 rows (see toPage). */
  directReplies(postId: string, viewerId: string, order: PostOrder, cursor: string | undefined, limit: number) {
    const { after, orderBy } = pageAfter(order, cursor);
    return this.db.$queryRaw<FeedItemRow[]>`
      ${selectFeedItems(viewerId)}
      WHERE p.reply_to_id = ${postId}::uuid AND p.deleted_at IS NULL AND ${visibleTo(viewerId)}
      ${after}
      ${orderBy}
      LIMIT ${limit + 1}`;
  }

  /** The answers to the given replies, oldest first, so they read as a conversation. */
  repliesTo(replyIds: string[], viewerId: string) {
    if (replyIds.length === 0) return Promise.resolve([]);
    return this.db.$queryRaw<FeedItemRow[]>`
      ${selectFeedItems(viewerId)}
      WHERE p.reply_to_id IN (${Prisma.join(replyIds.map((id) => Prisma.sql`${id}::uuid`))})
        AND p.deleted_at IS NULL AND ${visibleTo(viewerId)}
      ORDER BY p.id ASC`;
  }
}
