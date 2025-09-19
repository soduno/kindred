import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { channels, type ReactionKind, type ReactionResult } from "@some/contracts";
import { NotificationsService } from "../notifications/notifications.service.js";
import { EventBus } from "../realtime/event-bus.service.js";
import { type PostCounts, ReactionsRepository } from "./reactions.repository.js";

@Injectable()
export class ReactionsService {
  private readonly log = new Logger(ReactionsService.name);

  constructor(
    private readonly reactions: ReactionsRepository,
    private readonly events: EventBus,
    private readonly notifications: NotificationsService,
  ) {}

  async react(postId: string, userId: string, kind: ReactionKind | null): Promise<ReactionResult> {
    const authorId = await this.reactions.visibleAuthor(postId, userId);
    if (!authorId) throw new NotFoundException();

    const counts = await this.reactions.set(postId, userId, kind);
    // Everyone else watching the post gets the new counts, after this response has gone out.
    setImmediate(() => {
      this.broadcast(postId, counts);
      if (kind) void this.notifications.onReaction(userId, authorId, postId, kind);
    });

    return { postId, ...counts, myReaction: kind };
  }

  private broadcast(postId: string, counts: PostCounts) {
    this.events
      .publish(channels.post(postId), { type: "reaction.updated", postId, ...counts })
      .catch((error: Error) => this.log.error("Couldn't publish reaction.updated", error));
  }
}
