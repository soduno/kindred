import { CreateStoryBody, StoryReactionBody, StoryReplyBody, StoryVoteBody } from "@some/contracts";
import { createZodDto } from "nestjs-zod";

export class CreateStoryDto extends createZodDto(CreateStoryBody) {}
export class StoryVoteDto extends createZodDto(StoryVoteBody) {}
export class StoryReactionDto extends createZodDto(StoryReactionBody) {}
export class StoryReplyDto extends createZodDto(StoryReplyBody) {}
