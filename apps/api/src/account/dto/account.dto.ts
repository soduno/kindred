import { AccountBody } from "@some/contracts";
import { createZodDto } from "nestjs-zod";

/** PATCH /me/account: any subset of the account fields. */
export class UpdateAccountDto extends createZodDto(AccountBody.partial()) {}
