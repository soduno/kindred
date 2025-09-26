import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import type { FeedItem, Page } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { FeedQueryDto } from "./dto/feed.dto.js";
import { FeedService } from "./feed.service.js";

@Controller("feed")
@UseGuards(JwtAuthGuard)
export class FeedController {
  constructor(private readonly feed: FeedService) {}

  @Get()
  page(@UserId() userId: string, @Query() query: FeedQueryDto): Promise<Page<FeedItem>> {
    return this.feed.page(userId, query);
  }
}
