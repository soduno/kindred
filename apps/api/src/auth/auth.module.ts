import { Global, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AppConfig } from "../config/app.config.js";
import { UsersModule } from "../users/users.module.js";
import { ActivationService } from "./activation.service.js";
import { ActivationTokensRepository } from "./activation-tokens.repository.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";
import { PasswordHasher } from "./password.hasher.js";
import { PasswordResetService } from "./password-reset.service.js";
import { PasswordResetTokensRepository } from "./password-reset-tokens.repository.js";
import { RefreshCookie } from "./refresh-cookie.js";
import { RefreshTokensRepository } from "./refresh-tokens.repository.js";
import { SessionsController } from "./sessions.controller.js";
import { SessionsService } from "./sessions.service.js";

@Global()
@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      inject: [AppConfig],
      useFactory: (c: AppConfig) => ({ secret: c.jwtSecret, signOptions: { expiresIn: c.accessTokenTtlSeconds } }),
    }),
  ],
  controllers: [AuthController, SessionsController],
  providers: [
    AuthService,
    ActivationService,
    ActivationTokensRepository,
    PasswordResetService,
    SessionsService,
    PasswordHasher,
    RefreshCookie,
    RefreshTokensRepository,
    PasswordResetTokensRepository,
    JwtAuthGuard,
  ],
  exports: [JwtModule, JwtAuthGuard],
})
export class AuthModule {}
