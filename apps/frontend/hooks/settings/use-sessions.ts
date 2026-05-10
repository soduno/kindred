import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchSessions } from "@/lib/api/settings/settings.api";
import { settingsKeys } from "@/lib/api/settings/settings.keys";
import { toActiveSession } from "@/lib/settings/to-active-session";

export function useSessions() {
  const client = useApi();
  return useQuery({
    queryKey: settingsKeys.sessions(),
    queryFn: async () => (await fetchSessions(client)).map(toActiveSession),
  });
}
