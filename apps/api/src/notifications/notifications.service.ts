import { Injectable, Logger } from "@nestjs/common";
import {
  channels,
  type NotificationDto,
  type NotificationFilter,
  type Page,
  type ReactionKind,
  type ServerEvent,
} from "@some/contracts";
import { toPage } from "../common/page.js";
import { EventBus } from "../realtime/event-bus.service.js";
import { toNotification } from "./notification-row.js";
import { MENTION_PATTERN, MENTIONS_PER_POST, TYPES_IN_FILTER } from "./notifications.constants.js";
import { type NewNotification, NotificationsRepository } from "./notifications.repository.js";

interface PageQuery {
  filter: NotificationFilter;
  cursor?: string;
  limit: number;
}

/**
 * Creates notifications for other modules and keeps the recipient's list and badge live. The
 * `on…` methods are meant to run after the response has gone out: they never throw, they log.
 */
@Injectable()
export class NotificationsService {
  private readonly log = new Logger(NotificationsService.name);

  constructor(
    private readonly notifications: NotificationsRepository,
    private readonly events: EventBus,
  ) {}

  async list(me: string, query: PageQuery): Promise<Page<NotificationDto>> {
    const rows = await this.notifications.page(me, TYPES_IN_FILTER[query.filter], query.cursor, query.limit);
    return toPage(rows, query.limit, toNotification);
  }

  async markAllRead(me: string): Promise<void> {
    await this.notifications.markAllRead(me);
    this.publish(me, { type: "badges", badges: { notifications: 0 } });
  }

  unreadCount(me: string): Promise<number> {
    return this.notifications.unreadCount(me);
  }

  onReaction(actorId: string, postAuthorId: string, postId: string, kind: ReactionKind): Promise<void> {
    return this.notify({
      recipientId: postAuthorId,
      actorId,
      type: "reaction",
      groupKey: `reaction:${postId}`,
      subjectId: postId,
      reactionKind: kind,
    });
  }

  onReply(actorId: string, repliedToAuthorId: string, repliedToPostId: string): Promise<void> {
    return this.notify({
      recipientId: repliedToAuthorId,
      actorId,
      type: "reply",
      groupKey: `reply:${repliedToPostId}`,
      subjectId: repliedToPostId,
      reactionKind: null,
    });
  }

  /** Everyone @mentioned in a new post, except the author and anyone `alreadyTold` (e.g. replied to). */
  async onMentions(actorId: string, postId: string, body: string, alreadyTold: string[] = []): Promise<void> {
    const handles = [...new Set([...body.matchAll(MENTION_PATTERN)].map((match) => match[1]?.toLowerCase() ?? ""))];
    if (handles.length === 0) return;
    try {
      const users = await this.notifications.usersByHandle(handles.slice(0, MENTIONS_PER_POST));
      const skip = new Set([actorId, ...alreadyTold]);
      for (const user of users.filter((u) => !skip.has(u.id))) {
        await this.notify({
          recipientId: user.id,
          actorId,
          type: "mention",
          groupKey: `mention:${postId}`,
          subjectId: postId,
          reactionKind: null,
        });
      }
    } catch (error) {
      this.log.error("Couldn't notify mentions", error as Error);
    }
  }

  onFollow(actorId: string, followedId: string, requested: boolean): Promise<void> {
    const type = requested ? "follow_request" : "follow";
    return this.notify({ recipientId: followedId, actorId, type, groupKey: type, subjectId: null, reactionKind: null });
  }

  onWallPost(actorId: string, wallOwnerId: string, postId: string): Promise<void> {
    return this.notify({
      recipientId: wallOwnerId,
      actorId,
      type: "wall_post",
      groupKey: "wall_post",
      subjectId: postId,
      reactionKind: null,
    });
  }

  private async notify(n: NewNotification): Promise<void> {
    if (n.recipientId === n.actorId) return;
    try {
      if (!(await this.notifications.wants(n.recipientId, n.type))) return;
      const id = await this.notifications.record(n);
      const [row, unread] = await Promise.all([
        this.notifications.one(id, n.recipientId),
        this.notifications.unreadCount(n.recipientId),
      ]);
      if (row) this.publish(n.recipientId, { type: "notification.created", notification: toNotification(row) });
      this.publish(n.recipientId, { type: "badges", badges: { notifications: unread } });
    } catch (error) {
      this.log.error(`Couldn't create a ${n.type} notification`, error as Error);
    }
  }

  private publish(userId: string, event: ServerEvent): void {
    this.events
      .publish(channels.user(userId), event)
      .catch((error: Error) => this.log.error(`Couldn't publish ${event.type}`, error));
  }
}
