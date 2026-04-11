import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon.constants";
import type { AppNotification } from "@/types/notifications";
import "@/scss/components/notifications/notification-row.scss";

interface NotificationRowProps {
  notification: AppNotification & { timeAgo: string; icon: IconName; href: string };
  onFollowBack: (actorId: string) => void;
}

export function NotificationRow({ notification, onFollowBack }: NotificationRowProps) {
  return (
    <li className="notification_row" data-unread={notification.unread} data-fresh={notification.fresh}>
      <span className="notification_row_avatar">
        <Avatar initials={notification.actor.initials} tone={notification.actor.tone} size="lg" />
        <span className="notification_row_kind" data-kind={notification.kind}>
          <Icon name={notification.icon} size="xs" />
        </span>
      </span>
      <Link className="notification_row_text" href={notification.href}>
        <span className="notification_row_line">
          <strong>{notification.actor.name}</strong> {notification.text}
        </span>
        {notification.quote && <span className="notification_row_quote">{notification.quote}</span>}
        <span className="notification_row_time">{notification.timeAgo}</span>
      </Link>
      {notification.canFollowBack && (
        <CompactButton tone="brand" onClick={() => onFollowBack(notification.actor.id)}>
          Follow back
        </CompactButton>
      )}
      {notification.unread && <span className="notification_row_dot" role="img" aria-label="Unread" />}
    </li>
  );
}
