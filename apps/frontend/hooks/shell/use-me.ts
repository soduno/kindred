import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchMe } from "@/lib/api/me/me.api";
import { meKeys } from "@/lib/api/me/me.keys";
import { toCurrentUser } from "@/lib/people/to-current-user";

export function useMe() {
  const client = useApi();
  return useQuery({
    queryKey: meKeys.detail(),
    queryFn: async () => toCurrentUser(await fetchMe(client)),
    staleTime: Number.POSITIVE_INFINITY,
  });
}
