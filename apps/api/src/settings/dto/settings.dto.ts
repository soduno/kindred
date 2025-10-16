import { UserSettingsBody } from "@some/contracts";
import { createZodDto } from "nestjs-zod";

export class SettingsPatchDto extends createZodDto(UserSettingsBody.partial()) {}
