import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchAccount } from "@/lib/api/settings/settings.api";
import { settingsKeys } from "@/lib/api/settings/settings.keys";

export function useAccount() {
  const client = useApi();
  return useQuery({ queryKey: settingsKeys.account(), queryFn: () => fetchAccount(client) });
}
