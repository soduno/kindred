import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { PersonLink } from "@/components/ui/person-link";
import type { AvatarTone } from "@/types/people";
import "@/scss/components/feed/people-suggestions.scss";

interface SuggestedPerson {
  id: string;
  name: string;
  initials: string;
  tone: AvatarTone;
  following: boolean;
  mutualLabel: string;
  followLabel: string;
  href: string | null;
}

interface PeopleSuggestionsProps {
  people: SuggestedPerson[];
  onToggleFollow: (userId: string, following: boolean) => void;
}

export function PeopleSuggestions({ people, onToggleFollow }: PeopleSuggestionsProps) {
  return (
    <section className="people_suggestions" aria-labelledby="people-suggestions-title">
      <h2 id="people-suggestions-title" className="people_suggestions_title">
        People you may know
      </h2>
      <ul className="people_suggestions_list">
        {people.map((person) => (
          <li key={person.id} className="people_suggestions_row">
            <Avatar initials={person.initials} tone={person.tone} size="sm" />
            <div className="people_suggestions_text">
              <p className="people_suggestions_name">
                <PersonLink href={person.href}>{person.name}</PersonLink>
              </p>
              <p className="people_suggestions_mutual">{person.mutualLabel}</p>
            </div>
            <CompactButton
              tone={person.following ? "quiet" : "brand"}
              aria-pressed={person.following}
              onClick={() => onToggleFollow(person.id, person.following)}
            >
              {person.followLabel}
            </CompactButton>
          </li>
        ))}
      </ul>
    </section>
  );
}
