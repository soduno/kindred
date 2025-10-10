import { Injectable } from "@nestjs/common";
import type { ReactionKind } from "@some/contracts";
import { Prisma } from "@some/db";
import { PrismaService } from "../infra/prisma.service.js";
import { publicUserSelect } from "../users/users.repository.js";
import type { CreateStoryDto } from "./dto/stories.dto.js";
import { STORY_FEED_LIMIT, STORY_LIFETIME_MS, STORY_VIEWERS_LIMIT } from "./stories.constants.js";
import type { StoryRow } from "./story-row.js";

const myStorySelect = {
  id: true,
  body: true,
  background: true,
  mediaId: true,
  createdAt: true,
  viewCount: true,
  reactionCount: true,
} as const;

@Injectable()
export class StoriesRepository {
  constructor(private readonly db: PrismaService) {}

  async create(authorId: string, story: CreateStoryDto): Promise<string> {
    const { id } = await this.db.story.create({
      data: {
        authorId,
        body: story.body,
        mediaId: story.mediaId ?? null,
        background: story.background,
        font: story.font,
        audience: story.audience,
        location: story.location ?? null,
        mention: story.mention ?? null,
        hasPoll: story.poll,
        expiresAt: new Date(Date.now() + STORY_LIFETIME_MS),
      },
      select: { id: true },
    });
    return id;
  }

  /**
   * My live stories, those of everyone I follow, and close-friends stories from people who have me on
   * their list (even if I don't follow them).
   */
  feed(viewerId: string): Promise<StoryRow[]> {
    return this.db.$queryRaw<StoryRow[]>`
      ${selectStories(viewerId)}
       WHERE s.expires_at > now()
         AND (s.author_id = ${viewerId}::uuid
              OR (s.audience <> 'close_friends'
                  AND s.author_id IN (SELECT followee_id FROM follows WHERE follower_id = ${viewerId}::uuid))
              OR (s.audience = 'close_friends'
                  AND s.author_id IN (SELECT owner_id FROM close_friends WHERE friend_id = ${viewerId}::uuid)))
       ORDER BY s.author_id, s.id
       LIMIT ${STORY_FEED_LIMIT}`;
  }

  /** One live story, if the viewer may see it: theirs, public, by someone they follow, or for close friends they're one of. */
  async visible(storyId: string, viewerId: string): Promise<StoryRow | null> {
    const rows = await this.db.$queryRaw<StoryRow[]>`
      ${selectStories(viewerId)}
       WHERE s.id = ${storyId}::uuid
         AND s.expires_at > now()
         AND (s.author_id = ${viewerId}::uuid
              OR s.audience = 'public'
              OR (s.audience = 'followers'
                  AND EXISTS (SELECT 1 FROM follows
                               WHERE follower_id = ${viewerId}::uuid AND followee_id = s.author_id))
              OR (s.audience = 'close_friends'
                  AND EXISTS (SELECT 1 FROM close_friends
                               WHERE owner_id = s.author_id AND friend_id = ${viewerId}::uuid)))`;
    return rows[0] ?? null;
  }

  /** Remembers the view; only someone else's first view counts. */
  async markViewed(storyId: string, viewerId: string): Promise<void> {
    await this.db.$executeRaw`
      WITH first_view AS (
        INSERT INTO story_views (story_id, viewer_id) VALUES (${storyId}::uuid, ${viewerId}::uuid)
        ON CONFLICT DO NOTHING
        RETURNING story_id
      )
      UPDATE stories SET view_count = view_count + 1
       WHERE id IN (SELECT story_id FROM first_view) AND author_id <> ${viewerId}::uuid`;
  }

  /** One vote each; a second vote is ignored. */
  async vote(storyId: string, voterId: string, yes: boolean): Promise<void> {
    await this.db.$executeRaw`
      WITH new_vote AS (
        INSERT INTO story_votes (story_id, voter_id, yes) VALUES (${storyId}::uuid, ${voterId}::uuid, ${yes})
        ON CONFLICT DO NOTHING
        RETURNING yes
      )
      UPDATE stories
         SET poll_yes = poll_yes + CASE WHEN (SELECT yes FROM new_vote) THEN 1 ELSE 0 END,
             poll_no  = poll_no  + CASE WHEN (SELECT yes FROM new_vote) THEN 0 ELSE 1 END
       WHERE id = ${storyId}::uuid AND EXISTS (SELECT 1 FROM new_vote)`;
  }

  /** Sets my reaction; only the first one per person counts toward the total. */
  async react(storyId: string, userId: string, kind: ReactionKind): Promise<void> {
    await this.db.$executeRaw`
      WITH reaction AS (
        INSERT INTO story_reactions (story_id, user_id, kind)
        VALUES (${storyId}::uuid, ${userId}::uuid, ${kind}::reaction_kind)
        ON CONFLICT (story_id, user_id) DO UPDATE SET kind = EXCLUDED.kind, created_at = now()
        RETURNING (xmax = 0) AS inserted
      )
      UPDATE stories SET reaction_count = reaction_count + 1
       WHERE id = ${storyId}::uuid AND (SELECT inserted FROM reaction)`;
  }

  mine(authorId: string) {
    return this.db.story.findMany({
      where: { authorId, expiresAt: { gt: new Date() } },
      orderBy: { id: "desc" },
      select: myStorySelect,
    });
  }

  async viewers(storyId: string, authorId: string) {
    const views = await this.db.storyView.findMany({
      where: { storyId, story: { authorId }, viewerId: { not: authorId } },
      orderBy: { createdAt: "desc" },
      take: STORY_VIEWERS_LIMIT,
      select: { viewer: { select: publicUserSelect } },
    });
    return views.map((view) => view.viewer);
  }

  async isAuthor(storyId: string, userId: string): Promise<boolean> {
    return (await this.db.story.count({ where: { id: storyId, authorId: userId } })) > 0;
  }

  async delete(storyId: string, authorId: string): Promise<boolean> {
    const { count } = await this.db.story.deleteMany({ where: { id: storyId, authorId } });
    return count > 0;
  }
}

function selectStories(viewerId: string): Prisma.Sql {
  return Prisma.sql`
    SELECT s.id, s.author_id, u.handle, u.display_name, u.avatar_url,
           s.body, s.background, s.font, s.audience, s.location, s.mention, s.media_id,
           s.has_poll, s.poll_yes, s.poll_no, s.created_at, s.expires_at,
           v.yes AS my_vote,
           EXISTS (SELECT 1 FROM story_views sv WHERE sv.story_id = s.id AND sv.viewer_id = ${viewerId}::uuid) AS seen
      FROM stories s
      JOIN users u ON u.id = s.author_id
      LEFT JOIN story_votes v ON v.story_id = s.id AND v.voter_id = ${viewerId}::uuid`;
}
