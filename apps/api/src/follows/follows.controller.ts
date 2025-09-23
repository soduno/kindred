import { Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post, UseGuards } from "@nestjs/common";
import type { SuggestionDto } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { FollowsService } from "./follows.service.js";

@Controller("users")
@UseGuards(JwtAuthGuard)
export class FollowsController {
  constructor(private readonly follows: FollowsService) {}

  @Get("suggestions")
  suggestions(@UserId() userId: string): Promise<SuggestionDto[]> {
    return this.follows.suggestions(userId);
  }

  @Post(":id/follow")
  @HttpCode(HttpStatus.NO_CONTENT)
  follow(@UserId() userId: string, @Param("id", ParseUUIDPipe) targetId: string): Promise<void> {
    return this.follows.follow(userId, targetId);
  }

  @Delete(":id/follow")
  @HttpCode(HttpStatus.NO_CONTENT)
  unfollow(@UserId() userId: string, @Param("id", ParseUUIDPipe) targetId: string): Promise<void> {
    return this.follows.unfollow(userId, targetId);
  }
}
