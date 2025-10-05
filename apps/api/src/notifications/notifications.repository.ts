import { Injectable } from "@nestjs/common";
import type { NotificationType, ReactionKind } from "@some/contracts";
import { Prisma, uuidv7 } from "@some/db";
import { PrismaService } from "../infra/prisma.service.js";
import type { NotificationRow } from "./notification-row.js";
import { ACTORS_SHOWN, EXCERPT_LENGTH, UNREAD_NOTIFICATIONS_CAP } from "./notifications.constants.js";

export interface NewNotification {
  recipientId: string;
  actorId: string;
  type: NotificationType;
  groupKey: string;
  subjectId: string | null;
  reactionKind: ReactionKind | null;
}

@Injectable()
export class NotificationsRepository {
  constructor(private readonly db: PrismaService) {}

  /**
   * Adds the actor to the recipient's unread group for this key, or starts a new group. The count
   * only grows for someone new, so reacting twice doesn't make it "2 people". Returns the group id.
   */
  record(n: NewNotification): Promise<string> {
    return this.db.$transaction(async (tx) => {
      const [{ id }] = await tx.$queryRaw<[{ id: string }]>`
        INSERT INTO notifications (id, recipient_id, actor_id, type, group_key, subject_id, reaction_kind)
        VALUES (${uuidv7()}::uuid, ${n.recipientId}::uuid, ${n.actorId}::uuid, ${n.type}::notification_type,
                ${n.groupKey}, ${n.subjectId}::uuid, ${n.reactionKind}::reaction_kind)
        ON CONFLICT (recipient_id, group_key) WHERE read_at IS NULL DO UPDATE
           SET actor_id = EXCLUDED.actor_id,
               subject_id = EXCLUDED.subject_id,
               created_at = now(),
               reaction_kind = CASE WHEN notifications.reaction_kind = EXCLUDED.reaction_kind
                                    THEN EXCLUDED.reaction_kind END
        RETURNING id`;

      const [actor] = await tx.$queryRaw<[{ added: boolean }]>`
        INSERT INTO notification_actors (notification_id, actor_id) VALUES (${id}::uuid, ${n.actorId}::uuid)
        ON CONFLICT (notification_id, actor_id) DO UPDATE SET created_at = now()
        RETURNING (xmax = 0) AS added`;
      if (actor.added) {
        await tx.$executeRaw`UPDATE notifications SET actor_count = actor_count + 1 WHERE id = ${id}::uuid`;
      }
      return id;
    });
  }

  /** Newest activity first, paged on (created_at, id) because a growing group moves to the top. */
  page(recipientId: string, types: readonly NotificationType[], cursor: string | undefined, limit: number) {
    const after = cursor
      ? Prisma.sql`AND (n.created_at, n.id) < (SELECT created_at, id FROM notifications
                                                WHERE id = ${cursor}::uuid AND recipient_id = ${recipientId}::uuid)`
      : Prisma.empty;
    return this.db.$queryRaw<NotificationRow[]>`
      ${selectNotifications(recipientId)}
       WHERE n.recipient_id = ${recipientId}::uuid
         AND n.type = ANY(${types as NotificationType[]}::notification_type[])
         ${after}
       ORDER BY n.created_at DESC, n.id DESC
       LIMIT ${limit + 1}`;
  }

  async one(id: string, recipientId: string): Promise<NotificationRow | null> {
    const rows = await this.db.$queryRaw<NotificationRow[]>`
      ${selectNotifications(recipientId)}
       WHERE n.id = ${id}::uuid AND n.recipient_id = ${recipientId}::uuid`;
    return rows[0] ?? null;
  }

  async markAllRead(recipientId: string): Promise<void> {
    await this.db.$executeRaw`
      UPDATE notifications SET read_at = now() WHERE recipient_id = ${recipientId}::uuid AND read_at IS NULL`;
  }

  async unreadCount(recipientId: string): Promise<number> {
    const [{ unread }] = await this.db.$queryRaw<[{ unread: number }]>`
      SELECT count(*)::int AS unread
        FROM (SELECT 1 FROM notifications
               WHERE recipient_id = ${recipientId}::uuid AND read_at IS NULL
               LIMIT ${UNREAD_NOTIFICATIONS_CAP}) capped`;
    return unread;
  }

  /** Whether the recipient wants this kind of notification (Settings › Notifications). */
  async wants(recipientId: string, type: NotificationType): Promise<boolean> {
    const settings = await this.db.userSettings.findUnique({
      where: { userId: recipientId },
      select: { notifyReactions: true, notifyReplies: true, notifyFollows: true },
    });
    if (!settings) return true;
    if (type === "reaction") return settings.notifyReactions;
    if (type === "follow" || type === "follow_request") return settings.notifyFollows;
    return settings.notifyReplies;
  }

  /** Users behind @handles, for mention notifications. */
  usersByHandle(handles: string[]) {
    return this.db.user.findMany({ where: { handle: { in: handles, mode: "insensitive" } }, select: { id: true } });
  }
}

function selectNotifications(viewerId: string): Prisma.Sql {
  return Prisma.sql`
    SELECT n.id, n.type, n.actor_count, n.subject_id, n.reaction_kind, n.read_at, n.created_at,
           left(p.body, ${EXCERPT_LENGTH}) AS excerpt,
           actors.list AS actors,
           EXISTS (SELECT 1 FROM follows
                    WHERE follower_id = ${viewerId}::uuid AND followee_id = n.actor_id) AS following_back
      FROM notifications n
      LEFT JOIN posts p ON p.id = n.subject_id AND p.deleted_at IS NULL
      CROSS JOIN LATERAL (
        SELECT coalesce(json_agg(json_build_object(
                 'id', u.id, 'handle', u.handle, 'displayName', u.display_name, 'avatarUrl', u.avatar_url)
                 ORDER BY latest.created_at DESC), '[]') AS list
          FROM (SELECT actor_id, created_at FROM notification_actors
                 WHERE notification_id = n.id
                 ORDER BY created_at DESC
                 LIMIT ${ACTORS_SHOWN}) latest
          JOIN users u ON u.id = latest.actor_id
      ) actors`;
}
