import { Injectable } from "@nestjs/common";
import type { Session } from "@some/contracts";
import type { FastifyReply } from "fastify";
import { AppConfig } from "../config/app.config.js";
import { REFRESH_COOKIE, REFRESH_COOKIE_PATH } from "./auth.constants.js";
import type { IssuedSession } from "./auth.service.js";

/** Writes the refresh token as an httpOnly cookie and strips it from the JSON body. */
@Injectable()
export class RefreshCookie {
  constructor(private readonly config: AppConfig) {}

  attach(res: FastifyReply, { refreshToken, ...session }: IssuedSession): Session {
    res.setCookie(REFRESH_COOKIE, refreshToken, {
      httpOnly: true,
      secure: this.config.isProd,
      sameSite: "strict",
      path: REFRESH_COOKIE_PATH,
      maxAge: this.config.refreshTokenDays * 86_400,
    });
    return session;
  }

  clear(res: FastifyReply): void {
    res.clearCookie(REFRESH_COOKIE, { path: REFRESH_COOKIE_PATH });
  }
}
