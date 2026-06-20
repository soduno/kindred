import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchCommunities } from "@/lib/api/discussions/discussions.api";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";
import { toGroup } from "@/lib/discussions/to-group";
import type { Group } from "@/types/discussions";

export function useGroups<T = Group[]>(select?: (groups: Group[]) => T) {
  const client = useApi();
  return useQuery({
    queryKey: discussionsKeys.groups(),
    queryFn: async () => (await fetchCommunities(client)).map(toGroup),
    select,
  });
}
