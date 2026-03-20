import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchConnections } from "@/lib/api/connections/connections.api";
import { connectionsKeys } from "@/lib/api/connections/connections.keys";
import { toContact } from "@/lib/connections/to-contact";
import type { ConnectionTab } from "@/types/connections";

/** The first page of a tab, searched on the server. */
export function useConnections(tab: ConnectionTab, search = "") {
  const client = useApi();
  return useQuery({
    queryKey: connectionsKeys.list(tab, search),
    queryFn: async () => (await fetchConnections(client, tab, search)).items.map(toContact),
  });
}
