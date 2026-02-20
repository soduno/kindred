import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchSuggestions } from "@/lib/api/users/users.api";
import { usersKeys } from "@/lib/api/users/users.keys";
import { toSuggestion } from "@/lib/feed/to-suggestion";

export function useSuggestions() {
  const client = useApi();
  return useQuery({
    queryKey: usersKeys.suggestions(),
    queryFn: async () => (await fetchSuggestions(client)).map(toSuggestion),
  });
}
