import { Injectable } from "@nestjs/common";
import type { CreateDiscussionInput, DiscussionTab, DiscussionTopic } from "@some/contracts";
import { Prisma } from "@some/db";
import { PrismaService } from "../infra/prisma.service.js";
import type { CommunityRow, DiscussionRow } from "./discussion-row.js";
import { EXCERPT_LENGTH, REPLY_WEIGHT, UNREAD_CAP } from "./discussions.constants.js";

export interface DiscussionQuery {
  tab: DiscussionTab;
  topic?: DiscussionTopic;
  community?: string;
  cursor?: string;
  limit: number;
}

export interface NewCommunity {
  slug: string;
  name: string;
  topic: DiscussionTopic;
  description: string;
}

const score = (alias: string) => Prisma.raw(`(${alias}.reaction_total + ${REPLY_WEIGHT} * ${alias}.reply_count)`);

@Injectable()
export class DiscussionsRepository {
  constructor(private readonly db: PrismaService) {}

  /**
   * New and Joined are newest first. Trending puts pinned threads first, then votes and replies; it pages
   * on (pinned, score, id) by looking the cursor discussion up, so the cursor stays a plain id.
   * One community's list is served by posts_community_discussions_idx; my vote is a primary-key lookup.
   */
  page(viewerId: string, query: DiscussionQuery) {
    const conditions = [Prisma.sql`p.community_id IS NOT NULL AND p.deleted_at IS NULL`];
    if (query.topic) conditions.push(Prisma.sql`c.topic = ${query.topic}::discussion_topic`);
    if (query.community) conditions.push(Prisma.sql`p.community_id = ${query.community}::uuid`);
    if (query.tab === "joined") {
      conditions.push(Prisma.sql`p.community_id IN (SELECT community_id FROM community_members
                                                     WHERE user_id = ${viewerId}::uuid)`);
    }

    const trending = query.tab === "trending";
    if (query.cursor && trending) {
      conditions.push(Prisma.sql`(p.pinned, ${score("p")}, p.id) <
        (SELECT cur.pinned, ${score("cur")}, cur.id FROM posts cur WHERE cur.id = ${query.cursor}::uuid)`);
    } else if (query.cursor) {
      conditions.push(Prisma.sql`p.id < ${query.cursor}::uuid`);
    }
    const orderBy = trending
      ? Prisma.sql`ORDER BY p.pinned DESC, ${score("p")} DESC, p.id DESC`
      : Prisma.sql`ORDER BY p.id DESC`;

    return this.db.$queryRaw<DiscussionRow[]>`
      SELECT p.id, p.title, left(p.body, ${EXCERPT_LENGTH}) AS excerpt, p.pinned,
             p.reaction_total AS vote_count, r.kind AS my_reaction, p.reply_count, p.last_reply_at, p.created_at,
             c.id AS community_id, c.slug AS community_slug, c.name AS community_name, c.topic,
             u.id AS author_id, u.handle, u.display_name, u.avatar_url
        FROM posts p
        JOIN communities c ON c.id = p.community_id
        JOIN users u ON u.id = p.author_id
        LEFT JOIN reactions r ON r.post_id = p.id AND r.user_id = ${viewerId}::uuid
       WHERE ${Prisma.join(conditions, " AND ")}
       ${orderBy}
       LIMIT ${query.limit + 1}`;
  }

  /** Every community, only mine, or one, with how many discussions are new to me since I last looked. */
  communities(viewerId: string, filter: { onlyMine?: boolean; id?: string } = {}) {
    const conditions: Prisma.Sql[] = [];
    if (filter.onlyMine) conditions.push(Prisma.sql`m.user_id IS NOT NULL`);
    if (filter.id) conditions.push(Prisma.sql`c.id = ${filter.id}::uuid`);
    const where = conditions.length > 0 ? Prisma.sql`WHERE ${Prisma.join(conditions, " AND ")}` : Prisma.empty;
    return this.db.$queryRaw<CommunityRow[]>`
      SELECT c.id, c.slug, c.name, c.topic, c.description, c.member_count,
             m.user_id IS NOT NULL AS joined,
             CASE WHEN m.user_id IS NULL THEN 0 ELSE (
               SELECT count(*)::int FROM (
                 SELECT 1 FROM posts d
                  WHERE d.community_id = c.id AND d.deleted_at IS NULL
                    AND d.created_at > m.last_read_at AND d.author_id <> ${viewerId}::uuid
                  LIMIT ${UNREAD_CAP}) recent
             ) END AS unread
        FROM communities c
        LEFT JOIN community_members m ON m.community_id = c.id AND m.user_id = ${viewerId}::uuid
        ${where}
       ORDER BY c.member_count DESC, c.name`;
  }

  /** One community as the viewer sees it, the same shape as in the lists. */
  async community(viewerId: string, communityId: string): Promise<CommunityRow | null> {
    const [row] = await this.communities(viewerId, { id: communityId });
    return row ?? null;
  }

  /** Creates the community with its founder as the first member. Returns its id. */
  createCommunity(founderId: string, community: NewCommunity): Promise<string> {
    return this.db.$transaction(async (tx) => {
      const created = await tx.community.create({ data: { ...community, memberCount: 1 }, select: { id: true } });
      await tx.communityMember.create({ data: { communityId: created.id, userId: founderId } });
      return created.id;
    });
  }

  async communityExists(id: string): Promise<boolean> {
    return (await this.db.community.count({ where: { id } })) > 0;
  }

  /** Joins (or leaves) and moves the member count in the same transaction; a repeat changes nothing. */
  setMembership(userId: string, communityId: string, member: boolean): Promise<void> {
    return this.db.$transaction(async (tx) => {
      const changed = member
        ? await tx.$executeRaw`
            INSERT INTO community_members (community_id, user_id) VALUES (${communityId}::uuid, ${userId}::uuid)
            ON CONFLICT DO NOTHING`
        : await tx.$executeRaw`
            DELETE FROM community_members WHERE community_id = ${communityId}::uuid AND user_id = ${userId}::uuid`;
      if (changed > 0) {
        await tx.community.update({
          where: { id: communityId },
          data: { memberCount: { increment: member ? 1 : -1 } },
        });
      }
    });
  }

  async markAllRead(userId: string): Promise<void> {
    await this.db.communityMember.updateMany({ where: { userId }, data: { lastReadAt: new Date() } });
  }

  /** Starts a discussion; posting in a community joins it. Returns the post id. */
  async create(authorId: string, discussion: CreateDiscussionInput): Promise<string> {
    await this.setMembership(authorId, discussion.communityId, true);
    const post = await this.db.post.create({
      data: { authorId, communityId: discussion.communityId, title: discussion.title, body: discussion.body },
      select: { id: true },
    });
    return post.id;
  }
}
