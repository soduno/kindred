import { Controller, Get, UseGuards } from "@nestjs/common";
import type { Badges } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { MessagesRepository } from "../messages/messages.repository.js";
import { NotificationsService } from "../notifications/notifications.service.js";

@Controller("me/badges")
@UseGuards(JwtAuthGuard)
export class BadgesController {
  constructor(
    private readonly notifications: NotificationsService,
    private readonly messages: MessagesRepository,
  ) {}

  @Get()
  async get(@UserId() userId: string): Promise<Badges> {
    const [notifications, messages] = await Promise.all([
      this.notifications.unreadCount(userId),
      this.messages.unreadMessages(userId),
    ]);
    return { notifications, messages };
  }
}
