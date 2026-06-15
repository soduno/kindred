import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { startDiscussion } from "@/lib/api/discussions/discussions.api";
import { discussionsKeys } from "@/lib/api/discussions/discussions.keys";

interface NewThread {
  title: string;
  body: string;
}

/** Starts a discussion in the community (which also joins it); every list it shows up in refreshes. */
export function useCreateThread(communityId: string) {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ title, body }: NewThread) => startDiscussion(client, { communityId, title, body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: discussionsKeys.all }),
  });
}
