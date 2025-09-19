import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query, UseGuards } from "@nestjs/common";
import type { FeedItem, Page, PostDetailDto } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { CreatePostDto, ReplyQueryDto } from "./dto/posts.dto.js";
import { PostsService } from "./posts.service.js";

@Controller("posts")
@UseGuards(JwtAuthGuard)
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Post()
  create(@UserId() userId: string, @Body() body: CreatePostDto): Promise<FeedItem> {
    return this.posts.create(userId, body.body, body.replyToId);
  }

  @Get(":id")
  get(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<PostDetailDto> {
    return this.posts.get(id, userId);
  }

  @Get(":id/replies")
  replies(
    @UserId() userId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Query() query: ReplyQueryDto,
  ): Promise<Page<FeedItem>> {
    return this.posts.replies(id, userId, query);
  }
}
