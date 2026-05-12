import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { feedKeys } from "@/lib/api/feed/feed.keys";
import { updateSettings } from "@/lib/api/settings/settings.api";
import { settingsKeys } from "@/lib/api/settings/settings.keys";
import type { SettingsPatch, UserSettings } from "@/types/settings";

/** Optimistic settings change: toggles flip at once and roll back if saving fails. */
export function useUpdateSettings() {
  const client = useApi();
  const queryClient = useQueryClient();
  const key = settingsKeys.detail();

  return useMutation({
    mutationFn: (patch: SettingsPatch) => updateSettings(client, patch),
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot = queryClient.getQueryData<UserSettings>(key);
      queryClient.setQueryData<UserSettings>(key, (settings) => settings && { ...settings, ...patch });
      return { snapshot };
    },
    onError: (_error, _patch, context) => queryClient.setQueryData(key, context?.snapshot),
    onSuccess: (settings) => {
      queryClient.setQueryData(key, settings);
      // Muted words and the feed switches change what the feed shows.
      queryClient.invalidateQueries({ queryKey: feedKeys.all });
    },
  });
}
