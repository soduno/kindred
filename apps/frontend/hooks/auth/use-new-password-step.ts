import { type ChangeEvent, type FormEvent, useState } from "react";
import { PASSWORD_MIN_SCORE } from "@/constants/auth/auth.constants";
import { useResetPassword } from "@/hooks/auth/use-reset-password";
import { authErrorMessage } from "@/lib/auth/auth-error-message";
import { passwordMatchHint } from "@/lib/auth/password-match-hint";
import { passwordStrength } from "@/lib/auth/password-strength";

export function useNewPasswordStep(token: string, onSaved: () => void) {
  const resetPassword = useResetPassword();
  const [password, setPassword] = useState("");
  const [repeatedPassword, setRepeatedPassword] = useState("");

  const strength = passwordStrength(password);
  const matchHint = passwordMatchHint(password, repeatedPassword);
  const canSubmit = strength.score >= PASSWORD_MIN_SCORE && repeatedPassword === password;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canSubmit) resetPassword.mutate({ token, password }, { onSuccess: onSaved });
  }

  return {
    password,
    repeatedPassword,
    strength,
    matchHint,
    busy: resetPassword.isPending,
    canSubmit,
    error: resetPassword.isError ? authErrorMessage(resetPassword.error) : null,
    submitLabel: resetPassword.isPending ? "Saving…" : "Save new password",
    onPasswordChange: (event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value),
    onRepeatedPasswordChange: (event: ChangeEvent<HTMLInputElement>) => setRepeatedPassword(event.target.value),
    onSubmit: submit,
  };
}
