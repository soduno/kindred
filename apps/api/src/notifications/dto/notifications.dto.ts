import { NotificationQuery } from "@some/contracts";
import { createZodDto } from "nestjs-zod";

export class NotificationQueryDto extends createZodDto(NotificationQuery) {}
