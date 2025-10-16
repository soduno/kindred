import { Module } from "@nestjs/common";
import { CloseFriendsController } from "./close-friends.controller.js";
import { CloseFriendsRepository } from "./close-friends.repository.js";
import { CloseFriendsService } from "./close-friends.service.js";

@Module({
  controllers: [CloseFriendsController],
  providers: [CloseFriendsService, CloseFriendsRepository],
})
export class CloseFriendsModule {}
