import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { MediaDto } from "@some/contracts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { MEDIA_CACHE_CONTROL, MEDIA_FILE_PATTERN } from "./media.constants.js";
import { MediaService } from "./media.service.js";
import { MediaStorage } from "./media.storage.js";

@Controller("media")
export class MediaController {
  constructor(
    private readonly media: MediaService,
    private readonly storage: MediaStorage,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async upload(@UserId() userId: string, @Req() request: FastifyRequest): Promise<MediaDto> {
    const file = await request.file();
    if (!file) throw new BadRequestException("file_required");
    const data = await file.toBuffer();
    return this.media.upload(userId, file.mimetype, data);
  }

  /** Public, like any image URL: ids are random enough not to be guessed. */
  @Get(":file")
  async serve(@Param("file") fileName: string, @Res() reply: FastifyReply): Promise<void> {
    if (!MEDIA_FILE_PATTERN.test(fileName)) throw new NotFoundException();
    const stream = await this.storage.open(fileName);
    if (!stream) throw new NotFoundException();
    await reply.header("Content-Type", "image/webp").header("Cache-Control", MEDIA_CACHE_CONTROL).send(stream);
  }
}
