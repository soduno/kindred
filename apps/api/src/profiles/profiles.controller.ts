import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import type { PublicProfileDto } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { ProfilesService } from "./profiles.service.js";

@Controller("users/by-handle")
@UseGuards(JwtAuthGuard)
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  @Get(":handle")
  byHandle(@UserId() userId: string, @Param("handle") handle: string): Promise<PublicProfileDto> {
    return this.profiles.byHandle(handle, userId);
  }
}
