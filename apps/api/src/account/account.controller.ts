import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import type { AccountDto, ProfileDto } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { AccountService } from "./account.service.js";
import { UpdateAccountDto } from "./dto/account.dto.js";

@Controller("me")
@UseGuards(JwtAuthGuard)
export class AccountController {
  constructor(private readonly account: AccountService) {}

  /** The logged-in user's profile card (sidebar, profile page). */
  @Get()
  me(@UserId() userId: string): Promise<ProfileDto> {
    return this.account.profile(userId);
  }

  @Get("account")
  get(@UserId() userId: string): Promise<AccountDto> {
    return this.account.account(userId);
  }

  @Patch("account")
  update(@UserId() userId: string, @Body() body: UpdateAccountDto): Promise<AccountDto> {
    return this.account.update(userId, body);
  }
}
