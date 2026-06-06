import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchMarketplaceSummary } from "@/lib/api/marketplace/marketplace.api";
import { marketplaceKeys } from "@/lib/api/marketplace/marketplace.keys";

export function useMarketplaceSummary() {
  const client = useApi();
  return useQuery({ queryKey: marketplaceKeys.summary(), queryFn: () => fetchMarketplaceSummary(client) });
}
