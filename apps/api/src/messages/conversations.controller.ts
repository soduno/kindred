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
  Query,
  UseGuards,
} from "@nestjs/common";
import type { InboxItem, MessageReactionsDto, Page, ThreadMessageDto } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import {
  InboxQueryDto,
  MarkReadDto,
  MessagePageDto,
  MessageReactionDto,
  OpenConversationDto,
  SendMessageDto,
} from "./dto/messages.dto.js";
import { MessagesService } from "./messages.service.js";

@Controller("conversations")
@UseGuards(JwtAuthGuard)
export class ConversationsController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  inbox(@UserId() userId: string, @Query() query: InboxQueryDto): Promise<Page<InboxItem>> {
    return this.messages.inbox(userId, query.folder, query);
  }

  @Post()
  open(@UserId() userId: string, @Body() body: OpenConversationDto): Promise<InboxItem> {
    return this.messages.open(userId, body.userId);
  }

  @Get(":id/messages")
  thread(
    @UserId() userId: string,
    @Param("id", ParseUUIDPipe) conversationId: string,
    @Query() query: MessagePageDto,
  ): Promise<Page<ThreadMessageDto>> {
    return this.messages.thread(userId, conversationId, query);
  }

  @Post(":id/messages")
  send(
    @UserId() userId: string,
    @Param("id", ParseUUIDPipe) conversationId: string,
    @Body() body: SendMessageDto,
  ): Promise<ThreadMessageDto> {
    return this.messages.send(userId, conversationId, body.body);
  }

  @Put(":id/messages/:messageId/reaction")
  react(
    @UserId() userId: string,
    @Param("id", ParseUUIDPipe) conversationId: string,
    @Param("messageId", ParseUUIDPipe) messageId: string,
    @Body() body: MessageReactionDto,
  ): Promise<MessageReactionsDto> {
    return this.messages.react(userId, conversationId, messageId, body.kind);
  }

  @Delete(":id/messages/:messageId/reaction")
  unreact(
    @UserId() userId: string,
    @Param("id", ParseUUIDPipe) conversationId: string,
    @Param("messageId", ParseUUIDPipe) messageId: string,
  ): Promise<MessageReactionsDto> {
    return this.messages.react(userId, conversationId, messageId, null);
  }

  @Post(":id/read")
  @HttpCode(HttpStatus.NO_CONTENT)
  markRead(
    @UserId() userId: string,
    @Param("id", ParseUUIDPipe) conversationId: string,
    @Body() body: MarkReadDto,
  ): Promise<void> {
    return this.messages.markRead(userId, conversationId, body.messageId);
  }
}
