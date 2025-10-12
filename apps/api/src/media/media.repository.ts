import { Injectable } from "@nestjs/common";
import { PrismaService } from "../infra/prisma.service.js";

@Injectable()
export class MediaRepository {
  constructor(private readonly db: PrismaService) {}

  create(ownerId: string, size: { width: number; height: number }) {
    return this.db.media.create({ data: { ownerId, ...size }, select: { id: true } });
  }

  async countOwnedBy(mediaIds: string[], ownerId: string): Promise<number> {
    return this.db.media.count({ where: { id: { in: mediaIds }, ownerId } });
  }

  async isOwnedBy(mediaId: string, ownerId: string): Promise<boolean> {
    return (await this.db.media.count({ where: { id: mediaId, ownerId } })) > 0;
  }
}
