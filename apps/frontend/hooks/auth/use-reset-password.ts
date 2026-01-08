import type { ResetPasswordInput } from "@some/contracts";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { resetPassword } from "@/lib/api/auth/auth.api";

export function useResetPassword() {
  const client = useApi();
  return useMutation({ mutationFn: (body: ResetPasswordInput) => resetPassword(client, body) });
}
