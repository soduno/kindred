import { Injectable } from "@nestjs/common";
import { Prisma } from "@some/db";
import { PrismaService } from "../infra/prisma.service.js";
import { type FeedItemRow, type PostOrder, pageAfter, selectFeedItems, visibleTo } from "../posts/feed-item.query.js";

/** Top-level posts only: replies live under their post, wall posts on the profile. */
@Injectable()
export class FeedRepository {
  constructor(private readonly db: PrismaService) {}

  /** My own posts and the posts of everyone I follow. */
  following(viewerId: string, order: PostOrder, cursor: string | undefined, limit: number) {
    const { after, orderBy } = pageAfter(order, cursor);
    return this.db.$queryRaw<FeedItemRow[]>`
      ${selectFeedItems(viewerId)}
      WHERE p.reply_to_id IS NULL AND p.wall_owner_id IS NULL AND p.community_id IS NULL AND p.deleted_at IS NULL
        AND (
          p.author_id = ${viewerId}::uuid
          OR p.author_id IN (SELECT followee_id FROM follows WHERE follower_id = ${viewerId}::uuid)
        )
        AND ${notMuted(viewerId)}
      ${after}
      ${orderBy}
      LIMIT ${limit + 1}`;
  }

  /** Everything I'm allowed to see, newest first. Ranking comes later, from engagement_events. */
  everyone(viewerId: string, cursor: string | undefined, limit: number) {
    const { after, orderBy } = pageAfter("latest", cursor);
    return this.db.$queryRaw<FeedItemRow[]>`
      ${selectFeedItems(viewerId)}
      WHERE p.reply_to_id IS NULL AND p.wall_owner_id IS NULL AND p.community_id IS NULL AND p.deleted_at IS NULL
        AND ${visibleTo(viewerId)}
        AND ${notMuted(viewerId)}
      ${after}
      ${orderBy}
      LIMIT ${limit + 1}`;
  }
}

/** Hides other people's posts that contain one of my muted words (stored lowercased). */
function notMuted(viewerId: string): Prisma.Sql {
  return Prisma.sql`(
    p.author_id = ${viewerId}::uuid
    OR NOT EXISTS (SELECT 1
                     FROM user_feed_settings fs, unnest(fs.muted_words) AS word
                    WHERE fs.user_id = ${viewerId}::uuid AND strpos(lower(p.body), word) > 0)
  )`;
}
