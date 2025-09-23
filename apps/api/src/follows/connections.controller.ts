import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import type { ConnectionCounts, ConnectionDto, Page } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { ConnectionQueryDto } from "./dto/follows.dto.js";
import { FollowsService } from "./follows.service.js";

@Controller("me")
@UseGuards(JwtAuthGuard)
export class ConnectionsController {
  constructor(private readonly follows: FollowsService) {}

  @Get("connections")
  list(@UserId() userId: string, @Query() query: ConnectionQueryDto): Promise<Page<ConnectionDto>> {
    return this.follows.connections(userId, query);
  }

  @Get("connections/counts")
  counts(@UserId() userId: string): Promise<ConnectionCounts> {
    return this.follows.counts(userId);
  }

  @Post("follow-requests/:userId/accept")
  @HttpCode(HttpStatus.NO_CONTENT)
  accept(@UserId() userId: string, @Param("userId", ParseUUIDPipe) requesterId: string): Promise<void> {
    return this.follows.acceptRequest(userId, requesterId);
  }

  @Delete("follow-requests/:userId")
  @HttpCode(HttpStatus.NO_CONTENT)
  decline(@UserId() userId: string, @Param("userId", ParseUUIDPipe) requesterId: string): Promise<void> {
    return this.follows.declineRequest(userId, requesterId);
  }
}
