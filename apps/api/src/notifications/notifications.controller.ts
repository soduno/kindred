import { Controller, Get, HttpCode, HttpStatus, Post, Query, UseGuards } from "@nestjs/common";
import type { NotificationDto, Page } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { NotificationQueryDto } from "./dto/notifications.dto.js";
import { NotificationsService } from "./notifications.service.js";

@Controller("notifications")
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list(@UserId() userId: string, @Query() query: NotificationQueryDto): Promise<Page<NotificationDto>> {
    return this.notifications.list(userId, query);
  }

  @Post("read-all")
  @HttpCode(HttpStatus.NO_CONTENT)
  markAllRead(@UserId() userId: string): Promise<void> {
    return this.notifications.markAllRead(userId);
  }
}
