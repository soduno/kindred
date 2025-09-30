import {
  InboxQuery,
  MarkReadBody,
  MessageReactionBody,
  OpenConversationBody,
  PageQuery,
  SendMessageBody,
} from "@some/contracts";
import { createZodDto } from "nestjs-zod";

export class OpenConversationDto extends createZodDto(OpenConversationBody) {}
export class InboxQueryDto extends createZodDto(InboxQuery) {}
export class MessagePageDto extends createZodDto(PageQuery) {}
export class SendMessageDto extends createZodDto(SendMessageBody) {}
export class MarkReadDto extends createZodDto(MarkReadBody) {}
export class MessageReactionDto extends createZodDto(MessageReactionBody) {}
