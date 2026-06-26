"use client";

import { CompactButton } from "@/components/ui/compact-button";
import { FormError } from "@/components/ui/form-error";
import { SelectField } from "@/components/ui/select-field";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { GROUP_ABOUT_MAX, GROUP_NAME_MAX } from "@/constants/discussions/discussions.constants";
import { useCreateGroupForm } from "@/hooks/discussions/use-create-group-form";
import "@/scss/components/discussions/create-group-form.scss";

export function CreateGroupForm() {
  const form = useCreateGroupForm();

  return (
    <form className="create_group_form" onSubmit={form.onSubmit}>
      <TextField
        label="Group name"
        maxLength={GROUP_NAME_MAX}
        placeholder="Copenhagen Climbers"
        value={form.name}
        onChange={form.onNameChange}
      />
      <TextArea
        label="What is it about?"
        rows={3}
        maxLength={GROUP_ABOUT_MAX}
        value={form.about}
        onChange={form.onAboutChange}
      />
      <SelectField label="Category" options={form.categories} value={form.category} onChange={form.onCategoryChange} />
      <FormError message={form.error} />
      <CompactButton type="submit" tone="brand" size="md" disabled={form.submitDisabled}>
        {form.submitLabel}
      </CompactButton>
    </form>
  );
}
