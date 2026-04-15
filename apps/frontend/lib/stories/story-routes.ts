import { NEW_STORY_PATH, STORIES_PATH } from "@/constants/stories/stories.constants";

const MY_STORY_ID = "me";

/** The viewer's own entry in the story strip opens the composer; everyone else's opens the viewer. */
export function storyHref(userId: string): string {
  return userId === MY_STORY_ID ? NEW_STORY_PATH : `${STORIES_PATH}/${userId}`;
}
