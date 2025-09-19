import { Injectable } from "@nestjs/common";
import type { ReactionCounts, ReactionKind } from "@some/contracts";
import { PrismaService } from "../infra/prisma.service.js";
import { visibleTo } from "../posts/feed-item.query.js";

type Transaction = Parameters<Parameters<PrismaService["$transaction"]>[0]>[0];

export interface PostCounts {
  reactionTotal: number;
  reactions: ReactionCounts;
}

@Injectable()
export class ReactionsRepository {
  constructor(private readonly db: PrismaService) {}

  /** The post's author, when the viewer may see the post; null otherwise. */
  async visibleAuthor(postId: string, viewerId: string): Promise<string | null> {
    const rows = await this.db.$queryRaw<{ author_id: string }[]>`
      SELECT p.author_id
        FROM posts p
        JOIN users u ON u.id = p.author_id
       WHERE p.id = ${postId}::uuid AND p.deleted_at IS NULL AND ${visibleTo(viewerId)}`;
    return rows[0]?.author_id ?? null;
  }

  /**
   * Sets (or with null, removes) my reaction and moves the post's counters in the same transaction.
   * Returns the post's counts afterwards.
   */
  set(postId: string, userId: string, kind: ReactionKind | null): Promise<PostCounts> {
    return this.db.$transaction(async (tx) => {
      // Two quick taps from the same person must not both count, so they take turns.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${postId} || ${userId}, 0))`;

      const key = { postId_userId: { postId, userId } };
      const existing = await tx.reaction.findUnique({ where: key, select: { kind: true } });
      const previous = existing?.kind ?? null;

      if (previous !== kind) {
        if (previous) await this.decrementCount(tx, postId, previous);
        if (kind) await this.incrementCount(tx, postId, kind);

        const totalChange = (kind ? 1 : 0) - (previous ? 1 : 0);
        if (totalChange !== 0) {
          await tx.post.update({ where: { id: postId }, data: { reactionTotal: { increment: totalChange } } });
        }

        if (kind) {
          await tx.reaction.upsert({ where: key, create: { postId, userId, kind }, update: { kind } });
        } else {
          await tx.reaction.delete({ where: key });
        }
      }

      return this.counts(tx, postId);
    });
  }

  private incrementCount(tx: Transaction, postId: string, kind: ReactionKind) {
    return tx.postReactionCount.upsert({
      where: { postId_kind: { postId, kind } },
      create: { postId, kind, count: 1 },
      update: { count: { increment: 1 } },
    });
  }

  // Not an upsert: Postgres checks count >= 0 on the row an upsert would insert, even when it updates.
  private decrementCount(tx: Transaction, postId: string, kind: ReactionKind) {
    return tx.postReactionCount.update({
      where: { postId_kind: { postId, kind } },
      data: { count: { decrement: 1 } },
    });
  }

  private async counts(tx: Transaction, postId: string): Promise<PostCounts> {
    const post = await tx.post.findUniqueOrThrow({ where: { id: postId }, select: { reactionTotal: true } });
    const perKind = await tx.postReactionCount.findMany({
      where: { postId, count: { gt: 0 } },
      select: { kind: true, count: true },
    });
    const reactions: ReactionCounts = {};
    for (const { kind, count } of perKind) reactions[kind] = count;
    return { reactionTotal: post.reactionTotal, reactions };
  }
}
