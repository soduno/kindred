import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import type { FeedItem, Page, WallPostResult, WallSettings } from "@some/contracts";
import { PageQuery, WallPostBody, WallSettingsBody } from "@some/contracts";
import { createZodDto } from "nestjs-zod";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { WallService } from "./wall.service.js";

class PageQueryDto extends createZodDto(PageQuery) {}
class WallPostDto extends createZodDto(WallPostBody) {}
class WallSettingsPatchDto extends createZodDto(WallSettingsBody.partial()) {}

@Controller()
@UseGuards(JwtAuthGuard)
export class WallController {
  constructor(private readonly wall: WallService) {}

  @Get("users/:id/wall")
  wallOf(
    @UserId() viewerId: string,
    @Param("id", ParseUUIDPipe) userId: string,
    @Query() query: PageQueryDto,
  ): Promise<Page<FeedItem>> {
    return this.wall.wallOf(userId, viewerId, query);
  }

  @Get("users/:id/posts")
  postsBy(
    @UserId() viewerId: string,
    @Param("id", ParseUUIDPipe) userId: string,
    @Query() query: PageQueryDto,
  ): Promise<Page<FeedItem>> {
    return this.wall.postsBy(userId, viewerId, query);
  }

  @Post("users/:id/wall")
  write(
    @UserId() writerId: string,
    @Param("id", ParseUUIDPipe) ownerId: string,
    @Body() body: WallPostDto,
  ): Promise<WallPostResult> {
    return this.wall.write(ownerId, writerId, body.body);
  }

  @Get("me/wall-settings")
  settings(@UserId() userId: string): Promise<WallSettings> {
    return this.wall.settings(userId);
  }

  @Patch("me/wall-settings")
  updateSettings(@UserId() userId: string, @Body() patch: WallSettingsPatchDto): Promise<WallSettings> {
    return this.wall.updateSettings(userId, patch);
  }

  @Get("me/wall/pending")
  pending(@UserId() userId: string): Promise<FeedItem[]> {
    return this.wall.pending(userId);
  }

  @Post("me/wall/pending/:postId/approve")
  approve(@UserId() userId: string, @Param("postId", ParseUUIDPipe) postId: string): Promise<FeedItem> {
    return this.wall.approve(userId, postId);
  }

  @Delete("me/wall/pending/:postId")
  @HttpCode(HttpStatus.NO_CONTENT)
  decline(@UserId() userId: string, @Param("postId", ParseUUIDPipe) postId: string): Promise<void> {
    return this.wall.decline(userId, postId);
  }

  @Delete("me/wall/:postId")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@UserId() userId: string, @Param("postId", ParseUUIDPipe) postId: string): Promise<void> {
    return this.wall.remove(userId, postId);
  }
}
