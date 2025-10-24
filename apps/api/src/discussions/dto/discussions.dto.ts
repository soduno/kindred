import { CreateCommunityBody, CreateDiscussionBody, DiscussionQuery } from "@some/contracts";
import { createZodDto } from "nestjs-zod";

export class DiscussionQueryDto extends createZodDto(DiscussionQuery) {}
export class CreateDiscussionDto extends createZodDto(CreateDiscussionBody) {}
export class CreateCommunityDto extends createZodDto(CreateCommunityBody) {}
