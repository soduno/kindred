import type { RequestActivationInput } from "@some/contracts";
import { useMutation } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { requestActivation } from "@/lib/api/auth/auth.api";

export function useRequestActivation() {
  const client = useApi();
  return useMutation({ mutationFn: (body: RequestActivationInput) => requestActivation(client, body) });
}
