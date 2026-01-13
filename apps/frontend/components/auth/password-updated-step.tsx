import { AuthFormHeader } from "@/components/auth/auth-form-header";
import { AuthStepIcon } from "@/components/auth/auth-step-icon";
import { PrimaryLink } from "@/components/ui/primary-link";
import { LOGIN_PATH } from "@/constants/auth/auth.constants";
import "@/scss/components/auth/password-updated-step.scss";

export function PasswordUpdatedStep() {
  return (
    <div className="password_updated_step">
      <AuthStepIcon name="check" tone="success" />
      <AuthFormHeader title="Password updated">You can now log in with your new password.</AuthFormHeader>
      <PrimaryLink href={LOGIN_PATH}>Go to log in</PrimaryLink>
    </div>
  );
}
