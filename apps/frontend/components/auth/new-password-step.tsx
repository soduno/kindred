"use client";

import { AuthFormHeader } from "@/components/auth/auth-form-header";
import { AuthStepIcon } from "@/components/auth/auth-step-icon";
import { PasswordStrength } from "@/components/auth/password-strength";
import { FormError } from "@/components/ui/form-error";
import { PrimaryButton } from "@/components/ui/primary-button";
import { TextField } from "@/components/ui/text-field";
import { useNewPasswordStep } from "@/hooks/auth/use-new-password-step";
import "@/scss/components/auth/new-password-step.scss";

export function NewPasswordStep({ token, onSaved }: { token: string; onSaved: () => void }) {
  const step = useNewPasswordStep(token, onSaved);

  return (
    <form className="new_password_step" onSubmit={step.onSubmit} noValidate>
      <AuthStepIcon name="key" />
      <AuthFormHeader title="Choose a new password">You'll be logged out on your other devices.</AuthFormHeader>
      <TextField
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 10 characters"
        hint={step.strength.message}
        value={step.password}
        onChange={step.onPasswordChange}
      >
        <PasswordStrength bars={step.strength.bars} />
      </TextField>
      <TextField
        label="Repeat password"
        name="repeatedPassword"
        type="password"
        autoComplete="new-password"
        hint={step.matchHint?.message}
        hintTone={step.matchHint?.tone}
        value={step.repeatedPassword}
        onChange={step.onRepeatedPasswordChange}
      />
      <FormError message={step.error} />
      <PrimaryButton type="submit" busy={step.busy} disabled={!step.canSubmit}>
        {step.submitLabel}
      </PrimaryButton>
    </form>
  );
}
