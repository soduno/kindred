import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import type { MyStoryDto, PublicUser, StoryDto, StoryGroupDto } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { CreateStoryDto, StoryReactionDto, StoryReplyDto, StoryVoteDto } from "./dto/stories.dto.js";
import { StoriesService } from "./stories.service.js";

@Controller()
@UseGuards(JwtAuthGuard)
export class StoriesController {
  constructor(private readonly stories: StoriesService) {}

  @Get("stories")
  feed(@UserId() userId: string): Promise<StoryGroupDto[]> {
    return this.stories.feed(userId);
  }

  @Post("stories")
  create(@UserId() userId: string, @Body() body: CreateStoryDto): Promise<StoryDto> {
    return this.stories.create(userId, body);
  }

  @Get("me/stories")
  mine(@UserId() userId: string): Promise<MyStoryDto[]> {
    return this.stories.mine(userId);
  }

  @Post("stories/:id/view")
  @HttpCode(HttpStatus.NO_CONTENT)
  view(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<void> {
    return this.stories.markViewed(userId, id);
  }

  @Post("stories/:id/vote")
  vote(
    @UserId() userId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: StoryVoteDto,
  ): Promise<StoryDto> {
    return this.stories.vote(userId, id, body.yes);
  }

  @Put("stories/:id/reaction")
  @HttpCode(HttpStatus.NO_CONTENT)
  react(
    @UserId() userId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: StoryReactionDto,
  ): Promise<void> {
    return this.stories.react(userId, id, body.kind);
  }

  @Post("stories/:id/reply")
  reply(
    @UserId() userId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: StoryReplyDto,
  ): Promise<{ conversationId: string }> {
    return this.stories.reply(userId, id, body.body);
  }

  @Get("stories/:id/viewers")
  viewers(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<PublicUser[]> {
    return this.stories.viewers(userId, id);
  }

  @Delete("stories/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<void> {
    return this.stories.delete(userId, id);
  }
}
