import { Global, Module } from "@nestjs/common";
import { ChatFriendsController } from "./chat-friends.controller.js";
import { ConversationsController } from "./conversations.controller.js";
import { MessagesRepository } from "./messages.repository.js";
import { MessagesService } from "./messages.service.js";

/** Global so the realtime gateway can relay "typing" through MessagesService. */
@Global()
@Module({
  controllers: [ConversationsController, ChatFriendsController],
  providers: [MessagesService, MessagesRepository],
  exports: [MessagesService, MessagesRepository],
})
export class MessagesModule {}
