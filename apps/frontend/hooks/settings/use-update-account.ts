import type { AccountBody } from "@some/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { updateAccount } from "@/lib/api/me/me.api";
import { meKeys } from "@/lib/api/me/me.keys";
import { settingsKeys } from "@/lib/api/settings/settings.keys";

/** Saves the account; the name and bio also show in the sidebar and on the profile, so those refresh. */
export function useUpdateAccount() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (change: Partial<AccountBody>) => updateAccount(client, change),
    onSuccess: (account) => {
      queryClient.setQueryData(settingsKeys.account(), account);
      queryClient.invalidateQueries({ queryKey: meKeys.all });
    },
  });
}
