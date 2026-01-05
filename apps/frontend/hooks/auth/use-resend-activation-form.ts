import { type ChangeEvent, type FormEvent, useState } from "react";
import { LOGIN_PATH } from "@/constants/auth/auth.constants";
import { useRequestActivation } from "@/hooks/auth/use-request-activation";
import { authErrorMessage } from "@/lib/auth/auth-error-message";
import { isEmail } from "@/lib/auth/is-email";

export function useResendActivationForm() {
  const requestActivation = useRequestActivation();
  const [email, setEmail] = useState("");
  const trimmedEmail = email.trim();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    requestActivation.mutate({ email: trimmedEmail });
  }

  return {
    email,
    /** Set once a link is on its way: the form gives way to "check your inbox". */
    sentTo: requestActivation.isSuccess ? (requestActivation.variables?.email ?? null) : null,
    loginHref: LOGIN_PATH,
    busy: requestActivation.isPending,
    canSubmit: isEmail(trimmedEmail),
    error: requestActivation.isError ? authErrorMessage(requestActivation.error) : null,
    submitLabel: requestActivation.isPending ? "Sending…" : "Send activation link",
    onEmailChange: (event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value),
    onSubmit: submit,
  };
}
