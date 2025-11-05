import type { PrismaClient } from "../generated/client.js";

/**
 * Recounts every denormalized counter from its source table. Only the seed does this: removing the previous
 * run's people cascades away rows that real users' counters still include, and the seed inserts in bulk.
 */
export async function recountCounters(db: PrismaClient): Promise<void> {
  await db.$transaction([
    db.$executeRaw`
      UPDATE users u SET
        follower_count = (SELECT count(*) FROM follows f WHERE f.followee_id = u.id),
        following_count = (SELECT count(*) FROM follows f WHERE f.follower_id = u.id),
        post_count = (SELECT count(*) FROM posts p
                       WHERE p.author_id = u.id AND p.reply_to_id IS NULL AND p.community_id IS NULL
                         AND p.wall_owner_id IS NULL AND p.deleted_at IS NULL),
        saved_listing_count = (SELECT count(*) FROM listing_saves s WHERE s.user_id = u.id)`,

    db.$executeRaw`DELETE FROM post_reaction_counts`,
    db.$executeRaw`
      INSERT INTO post_reaction_counts (post_id, kind, count)
      SELECT post_id, kind, count(*) FROM reactions GROUP BY post_id, kind`,
    db.$executeRaw`
      UPDATE posts p SET reaction_total = (SELECT count(*) FROM reactions r WHERE r.post_id = p.id)`,

    // A reply counts on its parent and, one level up, on the thread's root (see PostsRepository.create).
    db.$executeRaw`
      WITH replies AS (
        SELECT r.reply_to_id AS post_id, r.created_at
          FROM posts r
         WHERE r.reply_to_id IS NOT NULL AND r.deleted_at IS NULL
        UNION ALL
        SELECT parent.reply_to_id, r.created_at
          FROM posts r JOIN posts parent ON parent.id = r.reply_to_id
         WHERE parent.reply_to_id IS NOT NULL AND r.deleted_at IS NULL
      ), totals AS (
        SELECT post_id, count(*) AS replies, max(created_at) AS last_reply_at FROM replies GROUP BY post_id
      )
      UPDATE posts p
         SET reply_count = COALESCE(t.replies, 0), last_reply_at = t.last_reply_at
        FROM posts self LEFT JOIN totals t ON t.post_id = self.id
       WHERE self.id = p.id`,

    db.$executeRaw`
      UPDATE conversation_members m SET unread_count = (
        SELECT count(*) FROM messages msg
         WHERE msg.conversation_id = m.conversation_id AND msg.sender_id <> m.user_id
           AND (m.last_read_message_id IS NULL OR msg.id > m.last_read_message_id))`,

    db.$executeRaw`
      UPDATE notifications n
         SET actor_count = (SELECT count(*) FROM notification_actors a WHERE a.notification_id = n.id)`,

    db.$executeRaw`
      UPDATE communities c
         SET member_count = (SELECT count(*) FROM community_members m WHERE m.community_id = c.id)`,

    db.$executeRaw`
      UPDATE stories s SET
        view_count = (SELECT count(*) FROM story_views v WHERE v.story_id = s.id),
        reaction_count = (SELECT count(*) FROM story_reactions r WHERE r.story_id = s.id),
        poll_yes = (SELECT count(*) FROM story_votes v WHERE v.story_id = s.id AND v.yes),
        poll_no = (SELECT count(*) FROM story_votes v WHERE v.story_id = s.id AND NOT v.yes)`,
  ]);
}
