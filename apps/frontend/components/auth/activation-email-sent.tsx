"use client";

import { AuthFormHeader } from "@/components/auth/auth-form-header";
import { AuthStepIcon } from "@/components/auth/auth-step-icon";
import { PrimaryLink } from "@/components/ui/primary-link";
import { TextButton } from "@/components/ui/text-button";
import { useActivationEmailSent } from "@/hooks/auth/use-activation-email-sent";
import "@/scss/components/auth/activation-email-sent.scss";

export function ActivationEmailSent({ email }: { email: string }) {
  const sent = useActivationEmailSent(email);

  return (
    <div className="activation_email_sent">
      <AuthStepIcon name="mail" tone="success" />
      <AuthFormHeader title="Almost there! Check your inbox">
        We've sent an activation link to <strong className="activation_email_sent_email">{sent.email}</strong>. Open it
        to activate your account and log in.
      </AuthFormHeader>
      <ol className="activation_email_sent_steps">
        <li>Open the email from Kindred</li>
        <li>Click "Activate account"</li>
        <li>You're in, and ready to say hi</li>
      </ol>
      <div className="activation_email_sent_resend">
        <span>Didn't get it? Check your spam folder.</span>
        <TextButton onClick={sent.onResend} disabled={sent.resendDisabled}>
          {sent.resendLabel}
        </TextButton>
      </div>
      <PrimaryLink href={sent.loginHref}>Go to log in</PrimaryLink>
    </div>
  );
}
