import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import type { ConnectionCounts, ConnectionDto, ConnectionTab, Page, SuggestionDto } from "@some/contracts";
import { toPage } from "../common/page.js";
import { NotificationsService } from "../notifications/notifications.service.js";
import { toConnection, toPublicUser } from "./connection-row.js";
import { SUGGESTION_COUNT, SUGGESTIONS_TAB_SIZE } from "./follows.constants.js";
import { FollowsRepository } from "./follows.repository.js";

interface ConnectionPageQuery {
  tab: ConnectionTab;
  q?: string;
  cursor?: string;
  limit: number;
}

@Injectable()
export class FollowsService {
  constructor(
    private readonly follows: FollowsRepository,
    private readonly notifications: NotificationsService,
  ) {}

  /** Follows right away, or sends a follow request when the account is private. */
  async follow(userId: string, targetId: string): Promise<void> {
    if (userId === targetId) throw new BadRequestException("cannot_follow_self");
    const target = await this.follows.findUser(targetId);
    if (!target) throw new NotFoundException();

    if (target.isPrivate) {
      await this.follows.requestToFollow(userId, targetId);
    } else {
      await this.follows.follow(userId, targetId);
    }
    setImmediate(() => void this.notifications.onFollow(userId, targetId, target.isPrivate));
  }

  unfollow(userId: string, targetId: string): Promise<void> {
    return this.follows.unfollow(userId, targetId);
  }

  async acceptRequest(userId: string, requesterId: string): Promise<void> {
    if (!(await this.follows.acceptRequest(userId, requesterId))) throw new NotFoundException();
  }

  async declineRequest(userId: string, requesterId: string): Promise<void> {
    if (!(await this.follows.declineRequest(userId, requesterId))) throw new NotFoundException();
  }

  counts(userId: string): Promise<ConnectionCounts> {
    return this.follows.counts(userId);
  }

  async suggestions(userId: string): Promise<SuggestionDto[]> {
    const rows = await this.follows.suggestions(userId, SUGGESTION_COUNT);
    return rows.map((row) => ({ user: toPublicUser(row), mutualCount: row.mutual_count, requested: row.requested }));
  }

  async connections(userId: string, query: ConnectionPageQuery): Promise<Page<ConnectionDto>> {
    const list = { search: query.q, cursor: query.cursor, limit: query.limit };

    switch (query.tab) {
      case "followers":
        return toPage(await this.follows.followers(userId, list), query.limit, toConnection);
      case "following":
        return toPage(await this.follows.following(userId, list), query.limit, toConnection);
      case "requests":
        return toPage(await this.follows.requestsTo(userId, list), query.limit, toConnection);
      case "suggestions": {
        const rows = await this.follows.suggestions(userId, SUGGESTIONS_TAB_SIZE, query.q);
        return { items: rows.map(toConnection), nextCursor: null };
      }
    }
  }
}
