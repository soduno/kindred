import type { ConnectionCounts } from "@some/contracts";
import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchConnectionCounts } from "@/lib/api/connections/connections.api";
import { connectionsKeys } from "@/lib/api/connections/connections.keys";

export function useConnectionCounts<T = ConnectionCounts>(select?: (counts: ConnectionCounts) => T) {
  const client = useApi();
  return useQuery({ queryKey: connectionsKeys.counts(), queryFn: () => fetchConnectionCounts(client), select });
}
