import type { SuggestionDto } from "@some/contracts";
import { toPerson } from "@/lib/people/to-person";
import type { Suggestion } from "@/types/feed";

/** A requested follow (private account) counts as followed here: the button shows it's been sent. */
export function toSuggestion(suggestion: SuggestionDto): Suggestion {
  return {
    ...toPerson(suggestion.user),
    handle: suggestion.user.handle,
    mutualCount: suggestion.mutualCount,
    following: suggestion.requested,
  };
}
