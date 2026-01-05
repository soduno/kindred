"use client";

import { ActivationEmailSent } from "@/components/auth/activation-email-sent";
import { AuthFormHeader } from "@/components/auth/auth-form-header";
import { AuthStepIcon } from "@/components/auth/auth-step-icon";
import { FormError } from "@/components/ui/form-error";
import { PrimaryButton } from "@/components/ui/primary-button";
import { TextField } from "@/components/ui/text-field";
import { TextLink } from "@/components/ui/text-link";
import { useResendActivationForm } from "@/hooks/auth/use-resend-activation-form";
import "@/scss/components/auth/resend-activation-form.scss";

export function ResendActivationForm() {
  const form = useResendActivationForm();

  if (form.sentTo) return <ActivationEmailSent email={form.sentTo} />;

  return (
    <form className="resend_activation_form" onSubmit={form.onSubmit} noValidate>
      <AuthStepIcon name="mail" />
      <AuthFormHeader title="Get a new activation link">
        Enter the email you signed up with, and we'll send you a fresh link.
      </AuthFormHeader>
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={form.email}
        onChange={form.onEmailChange}
      />
      <FormError message={form.error} />
      <PrimaryButton type="submit" busy={form.busy} disabled={!form.canSubmit}>
        {form.submitLabel}
      </PrimaryButton>
      <p className="resend_activation_form_back">
        <TextLink href={form.loginHref}>Back to log in</TextLink>
      </p>
    </form>
  );
}
