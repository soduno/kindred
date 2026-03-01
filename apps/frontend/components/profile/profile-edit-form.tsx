"use client";

import { CompactButton } from "@/components/ui/compact-button";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { BIO_MAX } from "@/constants/settings/settings.constants";
import { useProfileEditForm } from "@/hooks/profile/use-profile-edit-form";
import type { CurrentUser } from "@/types/people";
import "@/scss/components/profile/profile-edit-form.scss";

export function ProfileEditForm({ me, onSaved }: { me: CurrentUser; onSaved: () => void }) {
  const form = useProfileEditForm(me, onSaved);

  return (
    <form className="profile_edit_form" onSubmit={form.onSubmit}>
      <TextField label="Name" autoComplete="name" value={form.name} onChange={form.onNameChange} />
      <TextField label="City" autoComplete="address-level2" value={form.city} onChange={form.onCityChange} />
      <TextArea label="Bio" rows={3} maxLength={BIO_MAX} value={form.bio} onChange={form.onBioChange} />
      <CompactButton type="submit" tone="brand" size="md" disabled={form.saveDisabled}>
        {form.saveLabel}
      </CompactButton>
    </form>
  );
}
