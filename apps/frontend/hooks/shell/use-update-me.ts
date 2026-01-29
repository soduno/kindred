import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { updateAccount } from "@/lib/api/me/me.api";
import { meKeys } from "@/lib/api/me/me.keys";

export interface ProfileChange {
  name?: string;
  city?: string;
  bio?: string;
}

/** Saves the profile fields, then refetches the profile card so the sidebar and profile page follow. */
export function useUpdateMe() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, city, bio }: ProfileChange) =>
      updateAccount(client, { displayName: name, location: city, bio }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: meKeys.all }),
  });
}
