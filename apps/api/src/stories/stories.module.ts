import { Module } from "@nestjs/common";
import { StoriesController } from "./stories.controller.js";
import { StoriesRepository } from "./stories.repository.js";
import { StoriesService } from "./stories.service.js";

@Module({ controllers: [StoriesController], providers: [StoriesService, StoriesRepository] })
export class StoriesModule {}
