import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { feedKeys } from "@/lib/api/feed/feed.keys";
import { meKeys } from "@/lib/api/me/me.keys";
import { profilesKeys } from "@/lib/api/profiles/profiles.keys";
import { setFollowing } from "@/lib/api/users/users.api";
import type { PublicProfile } from "@/types/profiles";

/**
 * Follow / unfollow from a profile. Optimistic for a public account; a private one gets a request,
 * so the answer is refetched to show "Requested" and the counts as they really are.
 */
export function useFollowProfile(handle: string) {
  const client = useApi();
  const queryClient = useQueryClient();
  const profileKey = profilesKeys.detail(handle);

  return useMutation({
    mutationFn: ({ userId, following }: { userId: string; following: boolean }) =>
      setFollowing(client, userId, following),
    onMutate: async ({ following }) => {
      await queryClient.cancelQueries({ queryKey: profileKey });
      const snapshot = queryClient.getQueryData<PublicProfile>(profileKey);
      queryClient.setQueryData<PublicProfile>(
        profileKey,
        (profile) => profile && { ...profile, relationship: following ? "following" : "none" },
      );
      return { snapshot };
    },
    onError: (_error, _change, context) => queryClient.setQueryData(profileKey, context?.snapshot),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: profileKey });
      queryClient.invalidateQueries({ queryKey: feedKeys.list("following") });
      queryClient.invalidateQueries({ queryKey: meKeys.all });
    },
  });
}
