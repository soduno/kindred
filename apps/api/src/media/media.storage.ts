import { createReadStream, type ReadStream } from "node:fs";
import { mkdir, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { Injectable } from "@nestjs/common";
import { AppConfig } from "../config/app.config.js";

/** Image files on local disk. Swap for object storage (S3 or similar) when there's more than one API host. */
@Injectable()
export class MediaStorage {
  private readonly dir: string;

  constructor(private readonly config: AppConfig) {
    this.dir = resolve(config.mediaDir);
  }

  async save(fileName: string, data: Buffer): Promise<void> {
    await mkdir(this.dir, { recursive: true });
    await writeFile(join(this.dir, fileName), data);
  }

  async open(fileName: string): Promise<ReadStream | null> {
    const path = join(this.dir, fileName);
    const exists = await stat(path).then(
      (file) => file.isFile(),
      () => false,
    );
    return exists ? createReadStream(path) : null;
  }

  urlFor(mediaId: string): string {
    return `${this.config.mediaPublicUrl}/${mediaId}.webp`;
  }
}
