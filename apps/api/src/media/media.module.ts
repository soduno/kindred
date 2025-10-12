import { Global, Module } from "@nestjs/common";
import { MediaController } from "./media.controller.js";
import { MediaRepository } from "./media.repository.js";
import { MediaService } from "./media.service.js";
import { MediaStorage } from "./media.storage.js";

@Global()
@Module({
  controllers: [MediaController],
  providers: [MediaService, MediaRepository, MediaStorage],
  exports: [MediaService],
})
export class MediaModule {}
