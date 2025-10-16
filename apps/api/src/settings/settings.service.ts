import { Injectable } from "@nestjs/common";
import type { UserSettings } from "@some/contracts";
import { PresenceService } from "../realtime/presence.service.js";
import { SettingsRepository } from "./settings.repository.js";
import type { SettingsPatch } from "./settings.types.js";

@Injectable()
export class SettingsService {
  constructor(
    private readonly settings: SettingsRepository,
    private readonly presence: PresenceService,
  ) {}

  get(userId: string): Promise<UserSettings> {
    return this.settings.find(userId);
  }

  async update(userId: string, patch: SettingsPatch): Promise<UserSettings> {
    await this.settings.update(userId, patch);
    // Hiding takes effect right away; showing again starts with the next connection.
    if (patch.showOnline === false) await this.presence.hide(userId);
    return this.settings.find(userId);
  }
}
