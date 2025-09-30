import { Injectable } from "@nestjs/common";
import type { InboxFolder, MessageReactionDto, MessageReactionKind } from "@some/contracts";
import { Prisma } from "@some/db";
import { PrismaService } from "../infra/prisma.service.js";
import type { ChatFriendRow } from "./chat-friend-row.js";
import type { InboxRow, MessageRow, ThreadMessageRow } from "./inbox-row.js";
import { CHAT_FRIENDS_LIMIT } from "./messages.constants.js";

const messageSelect = { id: true, conversationId: true, senderId: true, body: true, createdAt: true } as const;
const reactionSelect = { userId: true, kind: true } as const;

/** The check constraint keeps message reactions to Love and Dislike, so the wider enum narrows safely. */
function toReactions(rows: { userId: string; kind: string }[]): MessageReactionDto[] {
  return rows.map((row) => ({ userId: row.userId, kind: row.kind as MessageReactionKind }));
}

/**
 * 1:1 conversations. A person gets a conversation_members row when they open the conversation or
 * when the first message reaches them, so nobody sees an empty conversation someone else opened.
 */
@Injectable()
export class MessagesRepository {
  constructor(private readonly db: PrismaService) {}

  /**
   * Whether I may start a conversation with them, by their "who can message me" setting. An existing
   * conversation stays open either way.
   */
  async mayMessage(me: string, otherId: string): Promise<boolean> {
    const rows = await this.db.$queryRaw<{ allowed: boolean }[]>`
      SELECT EXISTS (SELECT 1 FROM conversations c
                       JOIN conversation_members m ON m.conversation_id = c.id AND m.user_id = ${otherId}::uuid
                      WHERE c.user_a_id = least(${me}::uuid, ${otherId}::uuid)
                        AND c.user_b_id = greatest(${me}::uuid, ${otherId}::uuid))
             OR CASE coalesce(s.dm_audience, 'everyone')
                  WHEN 'everyone' THEN true
                  WHEN 'followers' THEN EXISTS (SELECT 1 FROM follows
                                                 WHERE follower_id = ${me}::uuid AND followee_id = ${otherId}::uuid)
                  ELSE false
                END AS allowed
        FROM users u
        LEFT JOIN user_settings s ON s.user_id = u.id
       WHERE u.id = ${otherId}::uuid`;
    return rows[0]?.allowed ?? false;
  }

  userExists(id: string) {
    return this.db.user.findUnique({ where: { id }, select: { id: true } });
  }

  /** Finds the pair's conversation, or starts it, and makes sure I'm a member. Returns its id. */
  async open(me: string, other: string): Promise<string> {
    // The pair is stored in id order (CHECK user_a_id < user_b_id), so each pair has one row.
    const [userAId, userBId] = me < other ? [me, other] : [other, me];
    const conversation = await this.db.conversation.upsert({
      where: { userAId_userBId: { userAId, userBId } },
      create: { userAId, userBId },
      update: {},
      select: { id: true },
    });
    await this.db.conversationMember.upsert({
      where: { conversationId_userId: { conversationId: conversation.id, userId: me } },
      create: { conversationId: conversation.id, userId: me },
      update: {},
    });
    return conversation.id;
  }

  /** The other person in a conversation I'm a member of; null when I'm not in it. */
  async otherPerson(conversationId: string, me: string): Promise<string | null> {
    const conversation = await this.db.conversation.findFirst({
      where: { id: conversationId, members: { some: { userId: me } } },
      select: { userAId: true, userBId: true },
    });
    if (!conversation) return null;
    return conversation.userAId === me ? conversation.userBId : conversation.userAId;
  }

  inbox(me: string, folder: InboxFolder, cursor: string | undefined, limit: number) {
    const after = cursor
      ? Prisma.sql`AND (COALESCE(c.last_message_at, c.created_at), c.id) < (
          (SELECT COALESCE(last_message_at, created_at) FROM conversations WHERE id = ${cursor}::uuid),
          ${cursor}::uuid)`
      : Prisma.empty;
    const inFolder = folder === "requests" ? isRequest(me) : Prisma.sql`NOT ${isRequest(me)}`;

    return this.db.$queryRaw<InboxRow[]>`
      ${inboxSelect(me)}
       AND ${inFolder}
       ${after}
     ORDER BY COALESCE(c.last_message_at, c.created_at) DESC, c.id DESC
     LIMIT ${limit + 1}`;
  }

  async inboxItem(me: string, conversationId: string): Promise<InboxRow | null> {
    const rows = await this.db.$queryRaw<InboxRow[]>`
      ${inboxSelect(me)}
       AND c.id = ${conversationId}::uuid`;
    return rows[0] ?? null;
  }

  /**
   * Newest first, each with its reactions (looked up by the message_reactions primary key).
   * Fetches limit + 1 rows (see toPage).
   */
  async messages(conversationId: string, cursor: string | undefined, limit: number): Promise<ThreadMessageRow[]> {
    const rows = await this.db.message.findMany({
      where: { conversationId, ...(cursor ? { id: { lt: cursor } } : {}) },
      orderBy: { id: "desc" },
      take: limit + 1,
      select: { ...messageSelect, reactions: { select: reactionSelect, orderBy: { createdAt: "asc" } } },
    });
    return rows.map((row) => ({ ...row, reactions: toReactions(row.reactions) }));
  }

  /**
   * Sets my reaction on a message in the conversation (null takes it away) and returns all of its
   * reactions; null when the message isn't in that conversation.
   */
  async react(
    conversationId: string,
    messageId: string,
    userId: string,
    kind: MessageReactionKind | null,
  ): Promise<MessageReactionDto[] | null> {
    return this.db.$transaction(async (tx) => {
      const message = await tx.message.findFirst({ where: { id: messageId, conversationId }, select: { id: true } });
      if (!message) return null;

      if (kind) {
        await tx.messageReaction.upsert({
          where: { messageId_userId: { messageId, userId } },
          create: { messageId, userId, kind },
          update: { kind },
        });
      } else {
        await tx.messageReaction.deleteMany({ where: { messageId, userId } });
      }
      const reactions = await tx.messageReaction.findMany({
        where: { messageId },
        select: reactionSelect,
        orderBy: { createdAt: "asc" },
      });
      return toReactions(reactions);
    });
  }

  /**
   * Saves the message, makes it the conversation's last one, and counts it as unread for the
   * other person (who becomes a member now if they weren't). My own read marker moves to it.
   */
  send(conversationId: string, senderId: string, recipientId: string, body: string): Promise<MessageRow> {
    return this.db.$transaction(async (tx) => {
      const message = await tx.message.create({ data: { conversationId, senderId, body }, select: messageSelect });

      await tx.conversation.update({
        where: { id: conversationId },
        data: { lastMessageId: message.id, lastMessageAt: message.createdAt },
      });
      await tx.conversationMember.upsert({
        where: { conversationId_userId: { conversationId, userId: recipientId } },
        create: { conversationId, userId: recipientId, unreadCount: 1 },
        update: { unreadCount: { increment: 1 } },
      });
      await tx.conversationMember.update({
        where: { conversationId_userId: { conversationId, userId: senderId } },
        data: { lastReadMessageId: message.id, unreadCount: 0 },
      });
      return message;
    });
  }

  /** Moves my read marker forward to `messageId` and recounts what's still unread after it. */
  async markRead(conversationId: string, me: string, messageId: string): Promise<void> {
    await this.db.$executeRaw`
      UPDATE conversation_members m
         SET last_read_message_id = ${messageId}::uuid,
             unread_count = (
               SELECT count(*)::int FROM messages
                WHERE conversation_id = m.conversation_id AND sender_id <> m.user_id AND id > ${messageId}::uuid
             )
       WHERE m.conversation_id = ${conversationId}::uuid
         AND m.user_id = ${me}::uuid
         AND (m.last_read_message_id IS NULL OR m.last_read_message_id < ${messageId}::uuid)
         AND EXISTS (SELECT 1 FROM messages WHERE id = ${messageId}::uuid AND conversation_id = m.conversation_id)`;
  }

  /** Everyone I follow or who follows me, with our conversation if there is one. */
  chatFriends(me: string): Promise<ChatFriendRow[]> {
    return this.db.$queryRaw<ChatFriendRow[]>`
      WITH friends AS (
        SELECT followee_id AS id FROM follows WHERE follower_id = ${me}::uuid
        UNION
        SELECT follower_id FROM follows WHERE followee_id = ${me}::uuid
      )
      SELECT u.id, u.handle, u.display_name, u.avatar_url, u.last_seen_at,
             c.id AS conversation_id,
             COALESCE(mine.unread_count, 0) AS unread,
             last.id AS last_id, last.sender_id AS last_sender_id, last.body AS last_body, last.created_at AS last_created_at
        FROM friends f
        JOIN users u ON u.id = f.id
        LEFT JOIN conversations c
          ON c.user_a_id = LEAST(${me}::uuid, u.id) AND c.user_b_id = GREATEST(${me}::uuid, u.id)
        LEFT JOIN conversation_members mine ON mine.conversation_id = c.id AND mine.user_id = ${me}::uuid
        LEFT JOIN messages last ON last.id = c.last_message_id
       ORDER BY c.last_message_at DESC NULLS LAST, u.display_name
       LIMIT ${CHAT_FRIENDS_LIMIT}`;
  }

  /** Unread messages across all my conversations, for the sidebar badge. */
  async unreadMessages(me: string): Promise<number> {
    const { _sum } = await this.db.conversationMember.aggregate({
      where: { userId: me },
      _sum: { unreadCount: true },
    });
    return _sum.unreadCount ?? 0;
  }
}

function inboxSelect(me: string): Prisma.Sql {
  return Prisma.sql`
    SELECT c.id, c.last_message_at,
           mine.unread_count AS unread,
           u.id AS other_id, u.handle, u.display_name, u.avatar_url,
           last.id AS last_id, last.sender_id AS last_sender_id, last.body AS last_body, last.created_at AS last_created_at,
           (SELECT r.created_at FROM messages r WHERE r.id = theirs.last_read_message_id) AS other_read_at
      FROM conversation_members mine
      JOIN conversations c ON c.id = mine.conversation_id
      JOIN users u ON u.id = CASE WHEN c.user_a_id = mine.user_id THEN c.user_b_id ELSE c.user_a_id END
      LEFT JOIN conversation_members theirs ON theirs.conversation_id = c.id AND theirs.user_id = u.id
      LEFT JOIN messages last ON last.id = c.last_message_id
     WHERE mine.user_id = ${me}::uuid`;
}

/**
 * A message request: someone I don't follow wrote to me and I haven't answered yet.
 * Uses the aliases from inboxSelect.
 */
function isRequest(me: string): Prisma.Sql {
  return Prisma.sql`(
    c.last_message_id IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = ${me}::uuid AND f.followee_id = u.id)
    AND NOT EXISTS (SELECT 1 FROM messages s WHERE s.conversation_id = c.id AND s.sender_id = ${me}::uuid)
  )`;
}
