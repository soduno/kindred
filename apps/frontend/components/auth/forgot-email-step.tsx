"use client";

import { AuthFormHeader } from "@/components/auth/auth-form-header";
import { AuthStepIcon } from "@/components/auth/auth-step-icon";
import { FormError } from "@/components/ui/form-error";
import { PrimaryButton } from "@/components/ui/primary-button";
import { TextField } from "@/components/ui/text-field";
import { TextLink } from "@/components/ui/text-link";
import { LOGIN_PATH } from "@/constants/auth/auth.constants";
import { useForgotEmailStep } from "@/hooks/auth/use-forgot-email-step";
import "@/scss/components/auth/forgot-email-step.scss";

interface ForgotEmailStepProps {
  initialEmail: string;
  onSent: (email: string) => void;
}

export function ForgotEmailStep({ initialEmail, onSent }: ForgotEmailStepProps) {
  const step = useForgotEmailStep(initialEmail, onSent);

  return (
    <form className="forgot_email_step" onSubmit={step.onSubmit} noValidate>
      <AuthStepIcon name="lock" />
      <AuthFormHeader title="Forgot your password?">
        Enter the email you signed up with, and we'll send you a link to choose a new password.
      </AuthFormHeader>
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={step.email}
        onChange={step.onEmailChange}
      />
      <FormError message={step.error} />
      <PrimaryButton type="submit" busy={step.busy} disabled={!step.canSubmit}>
        {step.submitLabel}
      </PrimaryButton>
      <p className="forgot_email_step_back">
        <TextLink href={LOGIN_PATH}>Back to log in</TextLink>
      </p>
    </form>
  );
}
