import { FeedQuery } from "@some/contracts";
import { createZodDto } from "nestjs-zod";

export class FeedQueryDto extends createZodDto(FeedQuery) {}
