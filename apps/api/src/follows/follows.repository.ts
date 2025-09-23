import { Injectable } from "@nestjs/common";
import { Prisma } from "@some/db";
import { containsPattern } from "../common/search-pattern.js";
import { PrismaService } from "../infra/prisma.service.js";
import type { ConnectionRow } from "./connection-row.js";
import { POPULAR_CANDIDATES, REQUEST_COUNT_CAP } from "./follows.constants.js";

interface ListQuery {
  search?: string;
  cursor?: string;
  limit: number;
}

/**
 * Follows and follow requests. Following and follower counts are denormalized on users and change
 * in the same statement as the follow row.
 */
@Injectable()
export class FollowsRepository {
  constructor(private readonly db: PrismaService) {}

  findUser(id: string) {
    return this.db.user.findUnique({ where: { id }, select: { id: true, isPrivate: true } });
  }

  async follow(followerId: string, followeeId: string): Promise<void> {
    await this.db.$executeRaw`
      WITH added AS (
        INSERT INTO follows (follower_id, followee_id)
        VALUES (${followerId}::uuid, ${followeeId}::uuid)
        ON CONFLICT DO NOTHING
        RETURNING follower_id, followee_id
      ),
      update_follower AS (
        UPDATE users SET following_count = following_count + 1 WHERE id IN (SELECT follower_id FROM added)
      )
      UPDATE users SET follower_count = follower_count + 1 WHERE id IN (SELECT followee_id FROM added)`;
  }

  /** Stops following, and withdraws a request that hasn't been answered yet. */
  async unfollow(followerId: string, followeeId: string): Promise<void> {
    await this.db.$transaction([
      this.db.$executeRaw`
        WITH removed AS (
          DELETE FROM follows
           WHERE follower_id = ${followerId}::uuid AND followee_id = ${followeeId}::uuid
          RETURNING follower_id, followee_id
        ),
        update_follower AS (
          UPDATE users SET following_count = following_count - 1 WHERE id IN (SELECT follower_id FROM removed)
        )
        UPDATE users SET follower_count = follower_count - 1 WHERE id IN (SELECT followee_id FROM removed)`,
      this.db.followRequest.deleteMany({ where: { requesterId: followerId, targetId: followeeId } }),
    ]);
  }

  async requestToFollow(requesterId: string, targetId: string): Promise<void> {
    await this.db.followRequest.upsert({
      where: { targetId_requesterId: { targetId, requesterId } },
      create: { targetId, requesterId },
      update: {},
    });
  }

  /** Turns the request into a follow. False when there was no such request. */
  async acceptRequest(targetId: string, requesterId: string): Promise<boolean> {
    const [result] = await this.db.$queryRaw<{ accepted: number }[]>`
      WITH request AS (
        DELETE FROM follow_requests
         WHERE target_id = ${targetId}::uuid AND requester_id = ${requesterId}::uuid
        RETURNING requester_id, target_id
      ),
      added AS (
        INSERT INTO follows (follower_id, followee_id)
        SELECT requester_id, target_id FROM request
        ON CONFLICT DO NOTHING
        RETURNING follower_id, followee_id
      ),
      update_follower AS (
        UPDATE users SET following_count = following_count + 1 WHERE id IN (SELECT follower_id FROM added)
      ),
      update_followee AS (
        UPDATE users SET follower_count = follower_count + 1 WHERE id IN (SELECT followee_id FROM added)
      )
      SELECT count(*)::int AS accepted FROM request`;
    return (result?.accepted ?? 0) > 0;
  }

  async declineRequest(targetId: string, requesterId: string): Promise<boolean> {
    const { count } = await this.db.followRequest.deleteMany({ where: { targetId, requesterId } });
    return count > 0;
  }

  async counts(userId: string) {
    const user = await this.db.user.findUniqueOrThrow({
      where: { id: userId },
      select: { followerCount: true, followingCount: true },
    });
    // Pending requests have no counter column; the count is capped, so it stays a short index scan.
    const [{ requests }] = await this.db.$queryRaw<[{ requests: number }]>`
      SELECT count(*)::int AS requests
        FROM (SELECT 1 FROM follow_requests WHERE target_id = ${userId}::uuid LIMIT ${REQUEST_COUNT_CAP}) capped`;
    return { followers: user.followerCount, following: user.followingCount, requests };
  }

  followers(userId: string, query: ListQuery) {
    const after = query.cursor
      ? Prisma.sql`AND (f.created_at, u.id) < (
          (SELECT created_at FROM follows WHERE follower_id = ${query.cursor}::uuid AND followee_id = ${userId}::uuid),
          ${query.cursor}::uuid)`
      : Prisma.empty;
    return this.db.$queryRaw<ConnectionRow[]>`
      SELECT ${connectionColumns(userId)}, NULL::timestamptz AS requested_at
        FROM follows f
        JOIN users u ON u.id = f.follower_id
       WHERE f.followee_id = ${userId}::uuid ${matching(query.search)} ${after}
       ORDER BY f.created_at DESC, u.id DESC
       LIMIT ${query.limit + 1}`;
  }

  following(userId: string, query: ListQuery) {
    const after = query.cursor
      ? Prisma.sql`AND (f.created_at, u.id) < (
          (SELECT created_at FROM follows WHERE follower_id = ${userId}::uuid AND followee_id = ${query.cursor}::uuid),
          ${query.cursor}::uuid)`
      : Prisma.empty;
    return this.db.$queryRaw<ConnectionRow[]>`
      SELECT ${connectionColumns(userId)}, NULL::timestamptz AS requested_at
        FROM follows f
        JOIN users u ON u.id = f.followee_id
       WHERE f.follower_id = ${userId}::uuid ${matching(query.search)} ${after}
       ORDER BY f.created_at DESC, u.id DESC
       LIMIT ${query.limit + 1}`;
  }

  requestsTo(userId: string, query: ListQuery) {
    const after = query.cursor
      ? Prisma.sql`AND (r.created_at, u.id) < (
          (SELECT created_at FROM follow_requests WHERE target_id = ${userId}::uuid AND requester_id = ${query.cursor}::uuid),
          ${query.cursor}::uuid)`
      : Prisma.empty;
    return this.db.$queryRaw<ConnectionRow[]>`
      SELECT ${connectionColumns(userId)}, r.created_at AS requested_at
        FROM follow_requests r
        JOIN users u ON u.id = r.requester_id
       WHERE r.target_id = ${userId}::uuid ${matching(query.search)} ${after}
       ORDER BY r.created_at DESC, u.id DESC
       LIMIT ${query.limit + 1}`;
  }

  /**
   * People I don't follow yet: first those followed by people I follow (most shared first), then
   * popular accounts.
   */
  suggestions(userId: string, limit: number, search?: string) {
    return this.db.$queryRaw<ConnectionRow[]>`
      WITH candidates AS (
        SELECT theirs.followee_id AS id
          FROM follows mine
          JOIN follows theirs ON theirs.follower_id = mine.followee_id
         WHERE mine.follower_id = ${userId}::uuid
        UNION
        SELECT id FROM (SELECT id FROM users ORDER BY follower_count DESC LIMIT ${POPULAR_CANDIDATES}) popular
      )
      SELECT ${connectionColumns(userId)}, NULL::timestamptz AS requested_at
        FROM candidates c
        JOIN users u ON u.id = c.id
       WHERE u.id <> ${userId}::uuid
         AND NOT EXISTS (SELECT 1 FROM follows x WHERE x.follower_id = ${userId}::uuid AND x.followee_id = u.id)
         ${matching(search)}
       ORDER BY mutual_count DESC, u.follower_count DESC, u.id DESC
       LIMIT ${limit}`;
  }
}

/** The columns of a ConnectionRow, seen from the user `me`. */
function connectionColumns(me: string): Prisma.Sql {
  return Prisma.sql`
    u.id, u.handle, u.display_name, u.avatar_url,
    EXISTS (SELECT 1 FROM follows x WHERE x.follower_id = ${me}::uuid AND x.followee_id = u.id) AS following,
    EXISTS (SELECT 1 FROM follows x WHERE x.follower_id = u.id AND x.followee_id = ${me}::uuid) AS follows_me,
    EXISTS (SELECT 1 FROM follow_requests x WHERE x.requester_id = ${me}::uuid AND x.target_id = u.id) AS requested,
    (SELECT count(*)::int
       FROM follows theirs
       JOIN follows mine ON mine.followee_id = theirs.follower_id AND mine.follower_id = ${me}::uuid
      WHERE theirs.followee_id = u.id) AS mutual_count`;
}

function matching(search: string | undefined): Prisma.Sql {
  if (!search) return Prisma.empty;
  const pattern = containsPattern(search);
  return Prisma.sql`AND (u.handle ILIKE ${pattern} OR u.display_name ILIKE ${pattern})`;
}
