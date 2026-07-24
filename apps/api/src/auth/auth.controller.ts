import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from "@nestjs/common";
import type { PublicUser, RegisterResult, Session } from "@some/contracts";
import type { FastifyReply, FastifyRequest } from "fastify";
import { ActivationService } from "./activation.service.js";
import { REFRESH_COOKIE } from "./auth.constants.js";
import { AuthService } from "./auth.service.js";
import { Client, type ClientInfo } from "./client-info.js";
import { SessionId, UserId } from "./current-user.decorator.js";
import {
  ActivateAccountDto,
  ChangePasswordDto,
  DemoLoginDto,
  LoginDto,
  RegisterDto,
  RequestActivationDto,
  RequestPasswordResetDto,
  ResetPasswordDto,
} from "./dto/auth.dto.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";
import { PasswordResetService } from "./password-reset.service.js";
import { RefreshCookie } from "./refresh-cookie.js";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly activation: ActivationService,
    private readonly passwordReset: PasswordResetService,
    private readonly cookie: RefreshCookie,
  ) {}

  @Post("register")
  register(@Body() body: RegisterDto, @Client() client: ClientInfo): Promise<RegisterResult> {
    return this.auth.register(body, client);
  }

  @Post("activate")
  @HttpCode(HttpStatus.OK)
  async activate(
    @Body() body: ActivateAccountDto,
    @Client() client: ClientInfo,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<Session> {
    return this.cookie.attach(res, await this.auth.activate(body.token, client));
  }

  @Post("activation")
  @HttpCode(HttpStatus.NO_CONTENT)
  requestActivation(@Body() body: RequestActivationDto, @Client() client: ClientInfo): Promise<void> {
    return this.activation.request(body.email, client.ip);
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() body: LoginDto,
    @Client() client: ClientInfo,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<Session> {
    return this.cookie.attach(res, await this.auth.login(body.handle, body.password, client));
  }

  @Get("demo")
  demoAccounts(): Promise<PublicUser[]> {
    return this.auth.demoAccounts();
  }

  @Post("demo")
  @HttpCode(HttpStatus.OK)
  async demoLogin(
    @Body() body: DemoLoginDto,
    @Client() client: ClientInfo,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<Session> {
    return this.cookie.attach(res, await this.auth.loginAsDemo(body.handle, client));
  }

  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: FastifyRequest,
    @Client() client: ClientInfo,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<Session> {
    return this.cookie.attach(res, await this.auth.refresh(req.cookies[REFRESH_COOKIE], client));
  }

  @Post("logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() req: FastifyRequest, @Res({ passthrough: true }) res: FastifyReply): Promise<void> {
    await this.auth.logout(req.cookies[REFRESH_COOKIE]);
    this.cookie.clear(res);
  }

  @Post("password")
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  changePassword(@UserId() userId: string, @SessionId() sessionId: string, @Body() body: ChangePasswordDto) {
    return this.auth.changePassword(userId, sessionId, body.currentPassword, body.newPassword);
  }

  @Post("password-reset")
  @HttpCode(HttpStatus.NO_CONTENT)
  requestPasswordReset(@Body() body: RequestPasswordResetDto, @Client() client: ClientInfo): Promise<void> {
    return this.passwordReset.request(body.email, client.ip);
  }

  @Post("password-reset/confirm")
  @HttpCode(HttpStatus.NO_CONTENT)
  confirmPasswordReset(@Body() body: ResetPasswordDto): Promise<void> {
    return this.passwordReset.confirm(body.token, body.password);
  }
}
