import { Avatar } from "@/components/ui/avatar";
import type { InboxRow } from "@/types/messages";
import "@/scss/components/messages/inbox-row-button.scss";

interface InboxRowButtonProps {
  row: InboxRow & { time: string; selected: boolean };
  onSelect: (threadId: string) => void;
}

export function InboxRowButton({ row, onSelect }: InboxRowButtonProps) {
  return (
    <button
      type="button"
      className="inbox_row_button"
      aria-current={row.selected ? "true" : undefined}
      data-unread={row.unread}
      onClick={() => onSelect(row.id)}
    >
      <Avatar initials={row.person.initials} tone={row.person.tone} size="lg" online={row.online} />
      <span className="inbox_row_button_text">
        <span className="inbox_row_button_top">
          <span className="inbox_row_button_name">{row.person.name}</span>
          <span className="inbox_row_button_time">{row.time}</span>
        </span>
        <span className="inbox_row_button_preview">{row.preview}</span>
      </span>
      {row.unread && <span className="inbox_row_button_dot" role="img" aria-label="Unread" />}
    </button>
  );
}
