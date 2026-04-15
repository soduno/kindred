import type { StoryGroupDto } from "@some/contracts";
import { toPerson } from "@/lib/people/to-person";
import { toStoryFrame } from "@/lib/stories/to-story-frame";
import type { StoryUser } from "@/types/stories";

export function toStoryUser(group: StoryGroupDto): StoryUser {
  const person = toPerson(group.user);
  return {
    ...person,
    handle: group.user.handle,
    firstName: person.name.split(" ")[0] ?? person.name,
    frames: group.stories.map(toStoryFrame),
  };
}
