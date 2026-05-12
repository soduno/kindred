import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchSettings } from "@/lib/api/settings/settings.api";
import { settingsKeys } from "@/lib/api/settings/settings.keys";
import type { UserSettings } from "@/types/settings";

export function useSettings<T = UserSettings>(select?: (settings: UserSettings) => T) {
  const client = useApi();
  return useQuery({ queryKey: settingsKeys.detail(), queryFn: () => fetchSettings(client), select });
}
