import { Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Put, UseGuards } from "@nestjs/common";
import type { CloseFriendDto } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { CloseFriendsService } from "./close-friends.service.js";

@Controller("me/close-friends")
@UseGuards(JwtAuthGuard)
export class CloseFriendsController {
  constructor(private readonly closeFriends: CloseFriendsService) {}

  @Get()
  list(@UserId() userId: string): Promise<CloseFriendDto[]> {
    return this.closeFriends.list(userId);
  }

  @Put(":userId")
  @HttpCode(HttpStatus.NO_CONTENT)
  add(@UserId() userId: string, @Param("userId", ParseUUIDPipe) friendId: string): Promise<void> {
    return this.closeFriends.add(userId, friendId);
  }

  @Delete(":userId")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@UserId() userId: string, @Param("userId", ParseUUIDPipe) friendId: string): Promise<void> {
    return this.closeFriends.remove(userId, friendId);
  }
}
