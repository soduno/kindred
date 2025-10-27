import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import type { DiscussionDto, FeedItem, Page } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { DiscussionsService } from "./discussions.service.js";
import { CreateDiscussionDto, DiscussionQueryDto } from "./dto/discussions.dto.js";

@Controller("discussions")
@UseGuards(JwtAuthGuard)
export class DiscussionsController {
  constructor(private readonly discussions: DiscussionsService) {}

  @Get()
  list(@UserId() userId: string, @Query() query: DiscussionQueryDto): Promise<Page<DiscussionDto>> {
    return this.discussions.list(userId, query);
  }

  @Post()
  start(@UserId() userId: string, @Body() body: CreateDiscussionDto): Promise<FeedItem> {
    return this.discussions.start(userId, body);
  }
}
