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
import type { CommunityDto } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { DiscussionsService } from "./discussions.service.js";
import { CreateCommunityDto } from "./dto/discussions.dto.js";

@Controller("communities")
@UseGuards(JwtAuthGuard)
export class CommunitiesController {
  constructor(private readonly discussions: DiscussionsService) {}

  @Get()
  all(@UserId() userId: string): Promise<CommunityDto[]> {
    return this.discussions.communities(userId, false);
  }

  @Post()
  create(@UserId() userId: string, @Body() body: CreateCommunityDto): Promise<CommunityDto> {
    return this.discussions.createCommunity(userId, body);
  }

  @Get("mine")
  mine(@UserId() userId: string): Promise<CommunityDto[]> {
    return this.discussions.communities(userId, true);
  }

  @Post("mine/read")
  @HttpCode(HttpStatus.NO_CONTENT)
  markAllRead(@UserId() userId: string): Promise<void> {
    return this.discussions.markAllRead(userId);
  }

  @Put(":id/membership")
  @HttpCode(HttpStatus.NO_CONTENT)
  join(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<void> {
    return this.discussions.setMembership(userId, id, true);
  }

  @Delete(":id/membership")
  @HttpCode(HttpStatus.NO_CONTENT)
  leave(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<void> {
    return this.discussions.setMembership(userId, id, false);
  }
}
