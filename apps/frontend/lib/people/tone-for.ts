import { PERSON_TONES } from "@/constants/people/people.constants";
import type { AvatarTone } from "@/types/people";

const FALLBACK_TONE: AvatarTone = "slate";

/** A stable colour for someone's initials avatar: a small hash of their id picks one. */
export function toneFor(userId: string): AvatarTone {
  let hash = 0;
  for (const char of userId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return PERSON_TONES[hash % PERSON_TONES.length] ?? FALLBACK_TONE;
}
