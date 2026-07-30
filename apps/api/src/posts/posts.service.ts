import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import {
  channels,
  type FeedItem,
  type Page,
  type PostDetailDto,
  type ReplySort,
  type ServerEvent,
} from "@some/contracts";
import { toPage } from "../common/page.js";
import { NotificationsService } from "../notifications/notifications.service.js";
import { EventBus } from "../realtime/event-bus.service.js";
import { toFeedItem } from "./feed-item.query.js";
import { PostsRepository } from "./posts.repository.js";

interface ReplyPageQuery {
  sort: ReplySort;
  cursor?: string;
  limit: number;
}

@Injectable()
export class PostsService {
  private readonly log = new Logger(PostsService.name);

  constructor(
    private readonly posts: PostsRepository,
    private readonly notifications: NotificationsService,
    private readonly events: EventBus,
  ) {}

  async create(authorId: string, body: string, replyToId?: string): Promise<FeedItem> {
    const thread = replyToId ? await this.threadFor(replyToId, authorId) : null;
    const id = await this.posts.create({
      authorId,
      body,
      replyToId: thread?.parentId ?? null,
      repliedTo: thread?.repliedTo ?? [],
    });

    setImmediate(() => {
      const told = thread ? [thread.answeredAuthorId] : [];
      if (thread && replyToId) void this.notifications.onReply(authorId, thread.answeredAuthorId, replyToId);
      void this.notifications.onMentions(authorId, id, body, told);
      if (!thread) void this.announce(authorId, id);
    });
    return this.get(id, authorId);
  }

  /** Tells the author's followers, and the author's other tabs, that a new post is in their feed. */
  private async announce(authorId: string, postId: string): Promise<void> {
    try {
      const event: ServerEvent = { type: "post.created", postId, authorId };
      const recipients = [authorId, ...(await this.posts.followerIds(authorId))];
      await Promise.all(recipients.map((userId) => this.events.publish(channels.user(userId), event)));
    } catch (error) {
      this.log.error("Couldn't announce a new post", error as Error);
    }
  }

  async get(postId: string, viewerId: string): Promise<PostDetailDto> {
    const row = await this.posts.findVisible(postId, viewerId);
    if (!row) throw new NotFoundException();
    return { ...toFeedItem(row), followingAuthor: row.author_followed };
  }

  /** A page of direct replies, each followed by the answers to it. */
  async replies(postId: string, viewerId: string, query: ReplyPageQuery): Promise<Page<FeedItem>> {
    await this.get(postId, viewerId);

    const rows = await this.posts.directReplies(postId, viewerId, query.sort, query.cursor, query.limit);
    const page = toPage(rows, query.limit, (row) => toFeedItem(row));
    const answers = await this.posts.repliesTo(
      page.items.map((reply) => reply.id),
      viewerId,
    );

    const items = page.items.flatMap((reply) => [
      reply,
      ...answers.filter((answer) => answer.reply_to_id === reply.id).map((answer) => toFeedItem(answer)),
    ]);
    return { items, nextCursor: page.nextCursor };
  }

  /**
   * Threads are one level deep under a post: answering a nested reply lands in the same thread.
   * The thread's root post counts every reply under it; a reply counts its direct answers.
   */
  private async threadFor(
    replyToId: string,
    viewerId: string,
  ): Promise<{ parentId: string; repliedTo: string[]; answeredAuthorId: string }> {
    await this.get(replyToId, viewerId);
    const target = await this.posts.findReplyTarget(replyToId);
    if (!target) throw new NotFoundException();

    // Answering the post itself.
    if (target.replyToId === null) {
      return { parentId: target.id, repliedTo: [target.id], answeredAuthorId: target.authorId };
    }

    // Answering a reply to the post.
    const rootId = target.replyTo?.replyToId ?? null;
    if (rootId === null) {
      return { parentId: target.id, repliedTo: [target.id, target.replyToId], answeredAuthorId: target.authorId };
    }

    // Answering a nested reply: the answer goes to the reply it's nested under.
    return { parentId: target.replyToId, repliedTo: [target.replyToId, rootId], answeredAuthorId: target.authorId };
  }
}
