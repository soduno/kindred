import { Controller, Get, UseGuards } from "@nestjs/common";
import type { ChatFriendDto } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { MessagesService } from "./messages.service.js";

@Controller("me/chat-friends")
@UseGuards(JwtAuthGuard)
export class ChatFriendsController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  list(@UserId() userId: string): Promise<ChatFriendDto[]> {
    return this.messages.chatFriends(userId);
  }
}
