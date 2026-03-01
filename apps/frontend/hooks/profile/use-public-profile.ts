import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchProfile } from "@/lib/api/profiles/profiles.api";
import { profilesKeys } from "@/lib/api/profiles/profiles.keys";
import { toPublicProfile } from "@/lib/profiles/to-public-profile";

export function usePublicProfile(handle: string) {
  const client = useApi();
  return useQuery({
    queryKey: profilesKeys.detail(handle),
    queryFn: async () => toPublicProfile(await fetchProfile(client, handle)),
    retry: false,
  });
}
