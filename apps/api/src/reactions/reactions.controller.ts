import { Body, Controller, Delete, Param, ParseUUIDPipe, Put, UseGuards } from "@nestjs/common";
import type { ReactionResult } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { ReactDto } from "./dto/reactions.dto.js";
import { ReactionsService } from "./reactions.service.js";

@Controller("posts/:id/reaction")
@UseGuards(JwtAuthGuard)
export class ReactionsController {
  constructor(private readonly reactions: ReactionsService) {}

  @Put()
  react(
    @UserId() userId: string,
    @Param("id", ParseUUIDPipe) postId: string,
    @Body() body: ReactDto,
  ): Promise<ReactionResult> {
    return this.reactions.react(postId, userId, body.kind);
  }

  @Delete()
  remove(@UserId() userId: string, @Param("id", ParseUUIDPipe) postId: string): Promise<ReactionResult> {
    return this.reactions.react(postId, userId, null);
  }
}
