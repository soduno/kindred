"use client";

import { PasswordStrength } from "@/components/auth/password-strength";
import { CompactButton } from "@/components/ui/compact-button";
import { FormError } from "@/components/ui/form-error";
import { TextField } from "@/components/ui/text-field";
import { useChangePasswordForm } from "@/hooks/settings/use-change-password-form";
import "@/scss/components/settings/change-password-form.scss";

export function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const form = useChangePasswordForm(onDone);

  return (
    <form className="change_password_form" onSubmit={form.onSubmit} noValidate>
      <TextField
        label="Current password"
        type="password"
        autoComplete="current-password"
        value={form.current}
        onChange={form.onCurrentChange}
      />
      <TextField
        label="New password"
        type="password"
        autoComplete="new-password"
        hint={form.strength.message}
        value={form.next}
        onChange={form.onNextChange}
      >
        <PasswordStrength bars={form.strength.bars} />
      </TextField>
      <TextField
        label="Repeat new password"
        type="password"
        autoComplete="new-password"
        hint={form.matchHint?.message}
        hintTone={form.matchHint?.tone}
        value={form.repeated}
        onChange={form.onRepeatedChange}
      />
      <FormError message={form.error} />
      <CompactButton type="submit" tone="brand" size="md" disabled={form.submitDisabled}>
        {form.submitLabel}
      </CompactButton>
    </form>
  );
}
