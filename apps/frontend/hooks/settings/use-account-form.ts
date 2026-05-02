import { type ChangeEvent, type FormEvent, useState } from "react";
import { useUpdateAccount } from "@/hooks/settings/use-update-account";
import { authErrorMessage } from "@/lib/auth/auth-error-message";
import type { AccountDetails } from "@/types/settings";

type Field = keyof AccountDetails;

export function useAccountForm(initial: AccountDetails) {
  const updateAccount = useUpdateAccount();
  const [values, setValues] = useState(initial);
  const changed = (Object.keys(initial) as Field[]).some((field) => values[field] !== initial[field]);

  function change(field: Field) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((current) => ({ ...current, [field]: event.target.value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateAccount.mutate({
      displayName: values.name.trim(),
      handle: values.handle.trim().replace(/^@/, ""),
      email: values.email.trim(),
      bio: values.bio.trim(),
    });
  }

  return {
    values,
    error: updateAccount.isError ? authErrorMessage(updateAccount.error) : null,
    saveDisabled: !changed || updateAccount.isPending,
    saveLabel: updateAccount.isPending ? "Saving…" : "Save changes",
    onNameChange: change("name"),
    onHandleChange: change("handle"),
    onEmailChange: change("email"),
    onBioChange: change("bio"),
    onSubmit: submit,
  };
}
