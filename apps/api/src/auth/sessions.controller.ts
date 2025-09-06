import { Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, UseGuards } from "@nestjs/common";
import type { SessionDto } from "@some/contracts";
import { SessionId, UserId } from "./current-user.decorator.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";
import { SessionsService } from "./sessions.service.js";

@Controller("me/sessions")
@UseGuards(JwtAuthGuard)
export class SessionsController {
  constructor(private readonly sessions: SessionsService) {}

  @Get()
  list(@UserId() userId: string, @SessionId() sessionId: string): Promise<SessionDto[]> {
    return this.sessions.list(userId, sessionId);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  end(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<void> {
    return this.sessions.end(userId, id);
  }
}
