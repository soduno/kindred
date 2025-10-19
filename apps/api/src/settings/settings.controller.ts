import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import type { UserSettings } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { SettingsPatchDto } from "./dto/settings.dto.js";
import { SettingsService } from "./settings.service.js";

@Controller("me/settings")
@UseGuards(JwtAuthGuard)
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  get(@UserId() userId: string): Promise<UserSettings> {
    return this.settings.get(userId);
  }

  @Patch()
  update(@UserId() userId: string, @Body() patch: SettingsPatchDto): Promise<UserSettings> {
    return this.settings.update(userId, patch);
  }
}
