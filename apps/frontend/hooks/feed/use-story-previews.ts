import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { useSession } from "@/hooks/auth/use-session";
import { fetchStoryGroups } from "@/lib/api/stories/stories.api";
import { storiesKeys } from "@/lib/api/stories/stories.keys";
import { toStoryPreview } from "@/lib/feed/to-story-preview";

export function useStoryPreviews() {
  const client = useApi();
  const myId = useSession()?.user.id;
  return useQuery({
    queryKey: storiesKeys.groups(),
    queryFn: () => fetchStoryGroups(client),
    select: (groups) => groups.map((group) => toStoryPreview(group, myId)),
  });
}
