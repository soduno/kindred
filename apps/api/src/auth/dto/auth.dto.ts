import {
  ActivateAccountBody,
  ChangePasswordBody,
  DemoLoginBody,
  LoginBody,
  RegisterBody,
  RequestActivationBody,
  RequestPasswordResetBody,
  ResetPasswordBody,
} from "@some/contracts";
import { createZodDto } from "nestjs-zod";

// Zod schemas live in @some/contracts so the frontend validates with the same rules.
export class RegisterDto extends createZodDto(RegisterBody) {}
export class LoginDto extends createZodDto(LoginBody) {}
export class DemoLoginDto extends createZodDto(DemoLoginBody) {}
export class ChangePasswordDto extends createZodDto(ChangePasswordBody) {}
export class RequestPasswordResetDto extends createZodDto(RequestPasswordResetBody) {}
export class ResetPasswordDto extends createZodDto(ResetPasswordBody) {}
export class ActivateAccountDto extends createZodDto(ActivateAccountBody) {}
export class RequestActivationDto extends createZodDto(RequestActivationBody) {}
