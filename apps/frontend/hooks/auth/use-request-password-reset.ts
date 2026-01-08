import type { RequestPasswordResetInput } from "@some/contracts";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { requestPasswordReset } from "@/lib/api/auth/auth.api";

export function useRequestPasswordReset() {
  const client = useApi();
  return useMutation({ mutationFn: (body: RequestPasswordResetInput) => requestPasswordReset(client, body) });
}
