import { Injectable } from "@nestjs/common";
import type { WallSettings } from "@some/contracts";
import { PrismaService } from "../infra/prisma.service.js";
import { type FeedItemRow, pageAfter, selectFeedItems, visibleTo } from "../posts/feed-item.query.js";
import { mayWriteOnWall } from "./wall-policy.query.js";

@Injectable()
export class WallRepository {
  constructor(private readonly db: PrismaService) {}

  /** The user's own top-level posts. */
  postsBy(userId: string, viewerId: string, cursor: string | undefined, limit: number) {
    const { after, orderBy } = pageAfter("latest", cursor);
    return this.db.$queryRaw<FeedItemRow[]>`
      ${selectFeedItems(viewerId)}
      WHERE p.author_id = ${userId}::uuid
        AND p.reply_to_id IS NULL AND p.wall_owner_id IS NULL AND p.community_id IS NULL AND p.deleted_at IS NULL
        AND ${visibleTo(viewerId)}
      ${after}
      ${orderBy}
      LIMIT ${limit + 1}`;
  }

  /** The profile wall: the user's own posts plus guest posts they have approved. */
  wall(userId: string, viewerId: string, cursor: string | undefined, limit: number) {
    const { after, orderBy } = pageAfter("latest", cursor);
    return this.db.$queryRaw<FeedItemRow[]>`
      ${selectFeedItems(viewerId)}
      WHERE p.deleted_at IS NULL AND p.reply_to_id IS NULL AND p.community_id IS NULL
        AND (
          (p.author_id = ${userId}::uuid AND p.wall_owner_id IS NULL)
          OR (p.wall_owner_id = ${userId}::uuid AND p.wall_status = 'approved')
        )
        AND ${visibleTo(viewerId)}
      ${after}
      ${orderBy}
      LIMIT ${limit + 1}`;
  }

  pending(ownerId: string) {
    return this.db.$queryRaw<FeedItemRow[]>`
      ${selectFeedItems(ownerId)}
      WHERE p.wall_owner_id = ${ownerId}::uuid AND p.wall_status = 'pending' AND p.deleted_at IS NULL
      ORDER BY p.id DESC`;
  }

  /** Moves a guest post on my wall from one status to another. False when it isn't in `from`. */
  async changeStatus(
    ownerId: string,
    postId: string,
    from: "pending" | "approved",
    to: "approved" | "rejected",
  ): Promise<boolean> {
    const { count } = await this.db.post.updateMany({
      where: { id: postId, wallOwnerId: ownerId, wallStatus: from },
      data: { wallStatus: to },
    });
    return count > 0;
  }

  /** The owner's approval setting, when the writer may write on their wall; null when they may not. */
  async wallFor(ownerId: string, writerId: string): Promise<{ requiresApproval: boolean } | null> {
    const rows = await this.db.$queryRaw<{ requires_approval: boolean }[]>`
      SELECT o.wall_requires_approval AS requires_approval
        FROM users o
       WHERE o.id = ${ownerId}::uuid AND ${mayWriteOnWall("o", writerId)}`;
    return rows[0] ? { requiresApproval: rows[0].requires_approval } : null;
  }

  async createWallPost(authorId: string, ownerId: string, body: string, pending: boolean): Promise<string> {
    const post = await this.db.post.create({
      data: { authorId, wallOwnerId: ownerId, wallStatus: pending ? "pending" : "approved", body },
      select: { id: true },
    });
    return post.id;
  }

  async settings(userId: string): Promise<WallSettings> {
    const user = await this.db.user.findUniqueOrThrow({ where: { id: userId }, select: wallSettingsSelect });
    return toWallSettings(user);
  }

  /** Turning review off lets everything that was waiting through. */
  updateSettings(userId: string, patch: Partial<WallSettings>): Promise<WallSettings> {
    return this.db.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: {
          wallPolicy: patch.audience,
          wallRequiresApproval: patch.reviewFirst,
          wallShowReposts: patch.showReposts,
          wallShowTagged: patch.showTagged,
        },
        select: wallSettingsSelect,
      });
      if (patch.reviewFirst === false) {
        await tx.post.updateMany({
          where: { wallOwnerId: userId, wallStatus: "pending" },
          data: { wallStatus: "approved" },
        });
      }
      return toWallSettings(user);
    });
  }
}

const wallSettingsSelect = {
  wallPolicy: true,
  wallRequiresApproval: true,
  wallShowReposts: true,
  wallShowTagged: true,
} as const;

function toWallSettings(user: {
  wallPolicy: WallSettings["audience"];
  wallRequiresApproval: boolean;
  wallShowReposts: boolean;
  wallShowTagged: boolean;
}): WallSettings {
  return {
    audience: user.wallPolicy,
    reviewFirst: user.wallRequiresApproval,
    showReposts: user.wallShowReposts,
    showTagged: user.wallShowTagged,
  };
}
