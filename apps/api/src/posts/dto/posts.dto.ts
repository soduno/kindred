import { CreatePostBody, ReplyQuery } from "@some/contracts";
import { createZodDto } from "nestjs-zod";

export class CreatePostDto extends createZodDto(CreatePostBody) {}
export class ReplyQueryDto extends createZodDto(ReplyQuery) {}
