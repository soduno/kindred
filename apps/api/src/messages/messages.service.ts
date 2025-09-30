import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import {
  type ChatFriendDto,
  channels,
  type InboxFolder,
  type InboxItem,
  type MessageReactionKind,
  type MessageReactionsDto,
  type Page,
  type ServerEvent,
  type ThreadMessageDto,
} from "@some/contracts";
import { toPage } from "../common/page.js";
import { EventBus } from "../realtime/event-bus.service.js";
import { PresenceService } from "../realtime/presence.service.js";
import { toChatFriend } from "./chat-friend-row.js";
import { toInboxItem, toMessage, toThreadMessage } from "./inbox-row.js";
import { MessagesRepository } from "./messages.repository.js";

interface PageQuery {
  cursor?: string;
  limit: number;
}

@Injectable()
export class MessagesService {
  private readonly log = new Logger(MessagesService.name);

  constructor(
    private readonly messages: MessagesRepository,
    private readonly events: EventBus,
    private readonly presence: PresenceService,
  ) {}

  /** A buyer writing about a listing may always reach the seller, whatever their message settings. */
  async open(me: string, otherUserId: string, { asBuyer = false } = {}): Promise<InboxItem> {
    if (me === otherUserId) throw new BadRequestException("cannot_message_self");
    if (!(await this.messages.userExists(otherUserId))) throw new NotFoundException();
    if (!asBuyer && !(await this.messages.mayMessage(me, otherUserId))) {
      throw new ForbiddenException("messages_closed");
    }

    const conversationId = await this.messages.open(me, otherUserId);
    const row = await this.messages.inboxItem(me, conversationId);
    if (!row) throw new NotFoundException();
    const online = await this.presence.onlineAmong([row.other_id]);
    return toInboxItem(row, online.has(row.other_id));
  }

  async inbox(me: string, folder: InboxFolder, query: PageQuery): Promise<Page<InboxItem>> {
    const rows = await this.messages.inbox(me, folder, query.cursor, query.limit);
    const online = await this.presence.onlineAmong(rows.map((row) => row.other_id));
    return toPage(rows, query.limit, (row) => toInboxItem(row, online.has(row.other_id)));
  }

  /** Unread first, then who's online, then whoever I talked with last. */
  async chatFriends(me: string): Promise<ChatFriendDto[]> {
    const rows = await this.messages.chatFriends(me);
    const online = await this.presence.onlineAmong(rows.map((row) => row.id));
    const friends = rows.map((row) => toChatFriend(row, online.has(row.id)));
    const rank = (friend: ChatFriendDto) => (friend.unread > 0 ? 0 : friend.online ? 1 : 2);
    // Array.sort is stable, so the query's "latest conversation first" order holds within each group.
    return friends.sort((a, b) => rank(a) - rank(b));
  }

  async thread(me: string, conversationId: string, query: PageQuery): Promise<Page<ThreadMessageDto>> {
    await this.otherPersonIn(conversationId, me);
    const rows = await this.messages.messages(conversationId, query.cursor, query.limit);
    return toPage(rows, query.limit, toThreadMessage);
  }

  async send(me: string, conversationId: string, body: string): Promise<ThreadMessageDto> {
    const recipientId = await this.otherPersonIn(conversationId, me);
    const message = toMessage(await this.messages.send(conversationId, me, recipientId, body));

    setImmediate(() => {
      const event: ServerEvent = { type: "message.created", message };
      this.publish(me, event);
      this.publish(recipientId, event);
      void this.pushUnreadCount(recipientId);
    });
    return { ...message, reactions: [] };
  }

  /** Love or Dislike on a message (null takes mine away); both of us see it change live. */
  async react(
    me: string,
    conversationId: string,
    messageId: string,
    kind: MessageReactionKind | null,
  ): Promise<MessageReactionsDto> {
    const other = await this.otherPersonIn(conversationId, me);
    const reactions = await this.messages.react(conversationId, messageId, me, kind);
    if (!reactions) throw new NotFoundException();

    const result: MessageReactionsDto = { conversationId, messageId, reactions };
    setImmediate(() => {
      const event: ServerEvent = { type: "message.reactions", ...result };
      this.publish(me, event);
      this.publish(other, event);
    });
    return result;
  }

  async markRead(me: string, conversationId: string, messageId: string): Promise<void> {
    await this.otherPersonIn(conversationId, me);
    await this.messages.markRead(conversationId, me, messageId);
    // My other tabs and devices update their badge too.
    setImmediate(() => void this.pushUnreadCount(me));
  }

  /** Relays "typing…" to the other person. Ignored when I'm not in the conversation. */
  async typing(me: string, conversationId: string): Promise<void> {
    const other = await this.messages.otherPerson(conversationId, me);
    if (other) this.publish(other, { type: "typing", conversationId, userId: me });
  }

  private async otherPersonIn(conversationId: string, me: string): Promise<string> {
    const other = await this.messages.otherPerson(conversationId, me);
    if (!other) throw new NotFoundException();
    return other;
  }

  private async pushUnreadCount(userId: string): Promise<void> {
    try {
      const messages = await this.messages.unreadMessages(userId);
      this.publish(userId, { type: "badges", badges: { messages } });
    } catch (error) {
      this.log.error("Couldn't push the unread count", error as Error);
    }
  }

  private publish(userId: string, event: ServerEvent): void {
    this.events
      .publish(channels.user(userId), event)
      .catch((error: Error) => this.log.error(`Couldn't publish ${event.type}`, error));
  }
}
