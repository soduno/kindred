"use client";

import { AuthFormHeader } from "@/components/auth/auth-form-header";
import { AuthStepIcon } from "@/components/auth/auth-step-icon";
import { TextButton } from "@/components/ui/text-button";
import { useCheckEmailStep } from "@/hooks/auth/use-check-email-step";
import "@/scss/components/auth/check-email-step.scss";

export function CheckEmailStep({ email, onChangeEmail }: { email: string; onChangeEmail: () => void }) {
  const step = useCheckEmailStep(email);

  return (
    <div className="check_email_step">
      <AuthStepIcon name="mail" />
      <AuthFormHeader title="Check your email">
        If an account exists for <strong className="check_email_step_email">{step.email}</strong>, we've sent a reset
        link. It works for 30 minutes.
      </AuthFormHeader>
      <div className="check_email_step_resend">
        <span>Didn't get it? Check your spam folder.</span>
        <TextButton onClick={step.onResend} disabled={step.resendDisabled}>
          {step.resendLabel}
        </TextButton>
      </div>
      <div className="check_email_step_change">
        <TextButton onClick={onChangeEmail}>Use a different email</TextButton>
      </div>
    </div>
  );
}
