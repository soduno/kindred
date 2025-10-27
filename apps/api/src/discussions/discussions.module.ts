import { Module } from "@nestjs/common";
import { PostsModule } from "../posts/posts.module.js";
import { CommunitiesController } from "./communities.controller.js";
import { DiscussionsController } from "./discussions.controller.js";
import { DiscussionsRepository } from "./discussions.repository.js";
import { DiscussionsService } from "./discussions.service.js";

@Module({
  imports: [PostsModule],
  controllers: [DiscussionsController, CommunitiesController],
  providers: [DiscussionsService, DiscussionsRepository],
})
export class DiscussionsModule {}
