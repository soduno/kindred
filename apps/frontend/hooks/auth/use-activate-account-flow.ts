import { useRouter, useSearchParams } from "next/navigation";
import { HOME_PATH, TOKEN_PARAM } from "@/constants/auth/auth.constants";
import { useActivateAccount } from "@/hooks/auth/use-activate-account";
import { authErrorMessage } from "@/lib/auth/auth-error-message";

/** Opened from the activation email. A click activates, so link scanners in mail clients can't spend the token. */
export function useActivateAccountFlow() {
  const router = useRouter();
  const token = useSearchParams().get(TOKEN_PARAM) ?? "";
  const activate = useActivateAccount();

  return {
    canActivate: token !== "" && !activate.isError,
    showResend: token === "" || activate.isError,
    error: activate.isError ? authErrorMessage(activate.error) : null,
    busy: activate.isPending || activate.isSuccess,
    submitLabel: activate.isPending || activate.isSuccess ? "Activating…" : "Activate account",
    onActivate: () => activate.mutate({ token }, { onSuccess: () => router.replace(HOME_PATH) }),
  };
}
