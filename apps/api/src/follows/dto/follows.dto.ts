import { ConnectionQuery } from "@some/contracts";
import { createZodDto } from "nestjs-zod";

export class ConnectionQueryDto extends createZodDto(ConnectionQuery) {}
