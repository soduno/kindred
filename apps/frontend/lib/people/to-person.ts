import type { PublicUser } from "@some/contracts";
import { initialsOf } from "@/lib/people/initials-of";
import { toneFor } from "@/lib/people/tone-for";
import type { Person } from "@/types/people";

export function toPerson(user: PublicUser): Person {
  return { id: user.id, name: user.displayName, initials: initialsOf(user.displayName), tone: toneFor(user.id) };
}
