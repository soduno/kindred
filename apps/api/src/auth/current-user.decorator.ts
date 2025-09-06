import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import type { AuthedRequest } from "./jwt-auth.guard.js";

/** The authenticated user's id. Use together with `@UseGuards(JwtAuthGuard)`. */
export const UserId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<AuthedRequest>().userId,
);

/** The current session's id (refresh-token family). Use together with `@UseGuards(JwtAuthGuard)`. */
export const SessionId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<AuthedRequest>().sessionId,
);
