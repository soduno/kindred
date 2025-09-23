import { Module } from "@nestjs/common";
import { ConnectionsController } from "./connections.controller.js";
import { FollowsController } from "./follows.controller.js";
import { FollowsRepository } from "./follows.repository.js";
import { FollowsService } from "./follows.service.js";

@Module({ controllers: [FollowsController, ConnectionsController], providers: [FollowsService, FollowsRepository] })
export class FollowsModule {}
