import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import type { FastifyRequest } from "fastify";

export interface ClientInfo {
  ip: string;
  userAgent: string | null;
}

/** Caller's IP (behind the proxy, via trustProxy) and user agent, for rate limits and the sessions list. */
export const Client = createParamDecorator((_: unknown, ctx: ExecutionContext): ClientInfo => {
  const req = ctx.switchToHttp().getRequest<FastifyRequest>();
  return { ip: req.ip, userAgent: req.headers["user-agent"]?.slice(0, 512) ?? null };
});
