import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchDemoAccounts } from "@/lib/api/auth/auth.api";
import { authKeys } from "@/lib/api/auth/auth.keys";

export function useDemoAccounts() {
  const client = useApi();
  return useQuery({ queryKey: authKeys.demoAccounts(), queryFn: () => fetchDemoAccounts(client) });
}
