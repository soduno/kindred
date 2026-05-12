"use client";

import { AvatarPicker } from "@/components/settings/avatar-picker";
import { SettingsPanel } from "@/components/settings/settings-panel";
import { CompactButton } from "@/components/ui/compact-button";
import { FormError } from "@/components/ui/form-error";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { BIO_MAX } from "@/constants/settings/settings.constants";
import { useAccountForm } from "@/hooks/settings/use-account-form";
import type { AccountDetails } from "@/types/settings";
import "@/scss/components/settings/account-form.scss";

export function AccountForm({ account }: { account: AccountDetails }) {
  const form = useAccountForm(account);

  return (
    <SettingsPanel title="Account">
      <form className="account_form" onSubmit={form.onSubmit}>
        <AvatarPicker />
        <TextField label="Name" autoComplete="name" value={form.values.name} onChange={form.onNameChange} />
        <TextField
          label="Username"
          leadingText="@"
          autoComplete="username"
          value={form.values.handle}
          onChange={form.onHandleChange}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={form.values.email}
          onChange={form.onEmailChange}
        />
        <TextArea label="Bio" rows={3} maxLength={BIO_MAX} value={form.values.bio} onChange={form.onBioChange} />
        <FormError message={form.error} />
        <div className="account_form_actions">
          <CompactButton type="submit" tone="brand" size="md" disabled={form.saveDisabled}>
            {form.saveLabel}
          </CompactButton>
        </div>
      </form>
    </SettingsPanel>
  );
}
