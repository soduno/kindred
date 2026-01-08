import { type ChangeEvent, type FormEvent, useState } from "react";
import { useRequestPasswordReset } from "@/hooks/auth/use-request-password-reset";
import { authErrorMessage } from "@/lib/auth/auth-error-message";
import { isEmail } from "@/lib/auth/is-email";

export function useForgotEmailStep(initialEmail: string, onSent: (email: string) => void) {
  const requestReset = useRequestPasswordReset();
  const [email, setEmail] = useState(initialEmail);
  const trimmedEmail = email.trim();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    requestReset.mutate({ email: trimmedEmail }, { onSuccess: () => onSent(trimmedEmail) });
  }

  return {
    email,
    busy: requestReset.isPending,
    canSubmit: isEmail(trimmedEmail),
    error: requestReset.isError ? authErrorMessage(requestReset.error) : null,
    submitLabel: requestReset.isPending ? "Sending…" : "Send reset link",
    onEmailChange: (event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value),
    onSubmit: submit,
  };
}
