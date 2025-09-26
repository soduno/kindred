import { Injectable, NotFoundException } from "@nestjs/common";
import type { PublicProfileDto } from "@some/contracts";
import { toPublicProfile } from "./profile-row.js";
import { ProfilesRepository } from "./profiles.repository.js";

@Injectable()
export class ProfilesService {
  constructor(private readonly profiles: ProfilesRepository) {}

  async byHandle(handle: string, viewerId: string): Promise<PublicProfileDto> {
    const row = await this.profiles.byHandle(handle, viewerId);
    if (!row) throw new NotFoundException();
    return toPublicProfile(row, viewerId);
  }
}
