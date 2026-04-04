"use client";

import { Avatar } from "@/components/ui/avatar";
import { SearchField } from "@/components/ui/search-field";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useNewMessagePicker } from "@/hooks/messages/use-new-message-picker";
import "@/scss/components/messages/new-message-picker.scss";

export function NewMessagePicker({ onStarted }: { onStarted: (conversationId: string) => void }) {
  const picker = useNewMessagePicker(onStarted);

  return (
    <div className="new_message_picker">
      <SearchField
        label="Search people"
        placeholder="Search by name or @handle"
        value={picker.search}
        onChange={picker.onSearchChange}
      />
      {picker.loading && <SkeletonList count={4} shape="row" label="Loading people" />}
      {picker.empty && <p className="new_message_picker_empty">{picker.emptyText}</p>}
      <ul className="new_message_picker_list">
        {picker.people.map((friend) => (
          <li key={friend.id}>
            <button
              type="button"
              className="new_message_picker_person"
              aria-busy={picker.busyId === friend.id}
              disabled={picker.busyId !== null}
              onClick={() => picker.onPick(friend.id)}
            >
              <Avatar initials={friend.person.initials} tone={friend.person.tone} size="sm" online={friend.online} />
              <span className="new_message_picker_text">
                <span className="new_message_picker_name">{friend.person.name}</span>
                <span className="new_message_picker_handle">@{friend.handle}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
