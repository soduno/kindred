import { Module } from "@nestjs/common";
import { PostsModule } from "../posts/posts.module.js";
import { WallController } from "./wall.controller.js";
import { WallRepository } from "./wall.repository.js";
import { WallService } from "./wall.service.js";

@Module({ imports: [PostsModule], controllers: [WallController], providers: [WallService, WallRepository] })
export class WallModule {}
