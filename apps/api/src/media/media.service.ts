import { BadRequestException, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { MEDIA_TYPES, type MediaDto } from "@some/contracts";
import sharp from "sharp";
import { RateLimiter } from "../infra/rate-limiter.js";
import {
  MEDIA_MAX_HEIGHT,
  MEDIA_MAX_WIDTH,
  MEDIA_WEBP_QUALITY,
  UPLOAD_LIMIT,
  UPLOAD_WINDOW_SECONDS,
} from "./media.constants.js";
import { MediaRepository } from "./media.repository.js";
import { MediaStorage } from "./media.storage.js";

const acceptedTypes: readonly string[] = MEDIA_TYPES;

@Injectable()
export class MediaService {
  constructor(
    private readonly media: MediaRepository,
    private readonly storage: MediaStorage,
    private readonly limiter: RateLimiter,
  ) {}

  /**
   * Re-encodes every upload: turned upright, shrunk to fit a phone screen, saved as WebP. Re-encoding
   * also drops EXIF data such as GPS position, and anything that isn't really an image fails here.
   */
  async upload(ownerId: string, mimeType: string, data: Buffer): Promise<MediaDto> {
    if (!acceptedTypes.includes(mimeType)) throw new BadRequestException("unsupported_media_type");
    if (!(await this.limiter.hit(`upload:${ownerId}`, UPLOAD_LIMIT, UPLOAD_WINDOW_SECONDS))) {
      throw new HttpException("too_many_uploads", HttpStatus.TOO_MANY_REQUESTS);
    }

    const image = await sharp(data)
      .rotate()
      .resize({ width: MEDIA_MAX_WIDTH, height: MEDIA_MAX_HEIGHT, fit: "inside", withoutEnlargement: true })
      .webp({ quality: MEDIA_WEBP_QUALITY })
      .toBuffer({ resolveWithObject: true })
      .catch(() => {
        throw new BadRequestException("unreadable_image");
      });

    const size = { width: image.info.width, height: image.info.height };
    const { id } = await this.media.create(ownerId, size);
    await this.storage.save(`${id}.webp`, image.data);
    return { id, url: this.storage.urlFor(id), ...size };
  }

  isOwnedBy(mediaId: string, ownerId: string): Promise<boolean> {
    return this.media.isOwnedBy(mediaId, ownerId);
  }

  async areOwnedBy(mediaIds: string[], ownerId: string): Promise<boolean> {
    const unique = [...new Set(mediaIds)];
    if (unique.length === 0) return true;
    return (await this.media.countOwnedBy(unique, ownerId)) === unique.length;
  }

  urlFor(mediaId: string): string {
    return this.storage.urlFor(mediaId);
  }
}
