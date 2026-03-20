import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { PersonLink } from "@/components/ui/person-link";
import type { ConnectionRow } from "@/lib/connections/connection-rows";
import "@/scss/components/connections/connection-row-item.scss";

interface ConnectionRowItemProps {
  row: ConnectionRow;
  onToggleFollow: (userId: string, following: boolean) => void;
  onAnswer: (userId: string, accept: boolean) => void;
}

export function ConnectionRowItem({ row, onToggleFollow, onAnswer }: ConnectionRowItemProps) {
  return (
    <li className="connection_row_item">
      <Avatar initials={row.initials} tone={row.tone} online={row.online} />
      <div className="connection_row_item_text">
        <p className="connection_row_item_name">
          <PersonLink href={row.href}>{row.name}</PersonLink>
        </p>
        <p className="connection_row_item_meta">
          @{row.handle} · {row.meta}
        </p>
      </div>
      {row.kind === "request" ? (
        <div className="connection_row_item_actions">
          <CompactButton tone="brand" onClick={() => onAnswer(row.id, true)}>
            Accept
          </CompactButton>
          <CompactButton onClick={() => onAnswer(row.id, false)}>Decline</CompactButton>
        </div>
      ) : (
        <CompactButton
          tone={row.following ? "quiet" : "brand"}
          aria-pressed={row.following}
          onClick={() => onToggleFollow(row.id, row.following)}
        >
          {row.followLabel}
        </CompactButton>
      )}
    </li>
  );
}
