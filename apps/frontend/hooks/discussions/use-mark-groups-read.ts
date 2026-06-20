import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useApi } from "@/hooks/api/use-api";
import { markCommunitiesRead } from "@/lib/api/discussions/discussions.api";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";

/** Opening the hub's feed counts everything in my groups as seen, so the "new" badges clear next time. */
export function useMarkGroupsRead(ready: boolean) {
  const client = useApi();
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: () => markCommunitiesRead(client),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: discussionsKeys.myCommunities() }),
  });

  useEffect(() => {
    if (ready) mutate();
  }, [ready, mutate]);
}
