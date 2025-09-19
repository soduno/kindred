import { ReactBody } from "@some/contracts";
import { createZodDto } from "nestjs-zod";

export class ReactDto extends createZodDto(ReactBody) {}
