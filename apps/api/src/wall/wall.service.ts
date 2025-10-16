import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import type { FeedItem, Page, WallPostResult, WallSettings } from "@some/contracts";
import { toPage } from "../common/page.js";
import { NotificationsService } from "../notifications/notifications.service.js";
import { toFeedItem } from "../posts/feed-item.query.js";
import { PostsService } from "../posts/posts.service.js";
import { WallRepository } from "./wall.repository.js";

interface WallPageQuery {
  cursor?: string;
  limit: number;
}

@Injectable()
export class WallService {
  constructor(
    private readonly wall: WallRepository,
    private readonly posts: PostsService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Writes on someone's wall, if their settings allow me; with review on it waits in their queue. */
  async write(ownerId: string, writerId: string, body: string): Promise<WallPostResult> {
    const wall = await this.wall.wallFor(ownerId, writerId);
    if (!wall) throw new ForbiddenException("wall_closed");

    const postId = await this.wall.createWallPost(writerId, ownerId, body, wall.requiresApproval);
    setImmediate(() => void this.notifications.onWallPost(writerId, ownerId, postId));
    return { post: await this.posts.get(postId, writerId), pending: wall.requiresApproval };
  }

  settings(userId: string): Promise<WallSettings> {
    return this.wall.settings(userId);
  }

  updateSettings(userId: string, patch: Partial<WallSettings>): Promise<WallSettings> {
    return this.wall.updateSettings(userId, patch);
  }

  async wallOf(userId: string, viewerId: string, query: WallPageQuery): Promise<Page<FeedItem>> {
    const rows = await this.wall.wall(userId, viewerId, query.cursor, query.limit);
    return toPage(rows, query.limit, (row) => toFeedItem(row));
  }

  async postsBy(userId: string, viewerId: string, query: WallPageQuery): Promise<Page<FeedItem>> {
    const rows = await this.wall.postsBy(userId, viewerId, query.cursor, query.limit);
    return toPage(rows, query.limit, (row) => toFeedItem(row));
  }

  async pending(ownerId: string): Promise<FeedItem[]> {
    const rows = await this.wall.pending(ownerId);
    return rows.map((row) => toFeedItem(row));
  }

  async approve(ownerId: string, postId: string): Promise<FeedItem> {
    if (!(await this.wall.changeStatus(ownerId, postId, "pending", "approved"))) throw new NotFoundException();
    return this.posts.get(postId, ownerId);
  }

  async decline(ownerId: string, postId: string): Promise<void> {
    if (!(await this.wall.changeStatus(ownerId, postId, "pending", "rejected"))) throw new NotFoundException();
  }

  /** Takes an approved guest post off my wall; the post stays the guest's. */
  async remove(ownerId: string, postId: string): Promise<void> {
    if (!(await this.wall.changeStatus(ownerId, postId, "approved", "rejected"))) throw new NotFoundException();
  }
}
