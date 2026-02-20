import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchMyCommunities } from "@/lib/api/discussions/discussions.api";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";
import { toGroupActivity } from "@/lib/feed/to-group-activity";

export function useGroupActivity() {
  const client = useApi();
  return useQuery({
    queryKey: discussionsKeys.myCommunities(),
    queryFn: () => fetchMyCommunities(client),
    select: (communities) => communities.map(toGroupActivity),
  });
}
