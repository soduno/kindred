import { type CanActivate, type ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { FastifyRequest } from "fastify";
import type { AccessClaims } from "./access-claims.js";

export interface AuthedRequest extends FastifyRequest {
  userId: string;
  /** The session (refresh-token family) this access token was issued for. */
  sessionId: string;
}

/** Stateless: verifying the JWT signature costs no DB or Redis round trip. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) throw new UnauthorizedException();
    try {
      const claims = this.jwt.verify<AccessClaims>(header.slice(7));
      req.userId = claims.sub;
      req.sessionId = claims.sid;
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}
