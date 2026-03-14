import type { WallSettings } from "@some/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { updateWallSettings } from "@/lib/api/wall/wall.api";
import { wallKeys } from "@/lib/api/wall/wall.keys";

/** Optimistic: the switch moves at once and moves back if saving fails. */
export function useUpdateWallSettings() {
  const client = useApi();
  const queryClient = useQueryClient();
  const settingsKey = wallKeys.settings();

  return useMutation({
    mutationFn: (change: Partial<WallSettings>) => updateWallSettings(client, change),
    onMutate: async (change) => {
      await queryClient.cancelQueries({ queryKey: settingsKey });
      const snapshot = queryClient.getQueryData<WallSettings>(settingsKey);
      queryClient.setQueryData<WallSettings>(settingsKey, (settings) => settings && { ...settings, ...change });
      return { snapshot };
    },
    onError: (_error, _change, context) => queryClient.setQueryData(settingsKey, context?.snapshot),
    onSuccess: (settings) => {
      queryClient.setQueryData(settingsKey, settings);
      // "Only me" changes what the wall shows.
      queryClient.invalidateQueries({ queryKey: wallKeys.postLists() });
    },
  });
}
