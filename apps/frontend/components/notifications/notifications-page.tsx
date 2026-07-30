"use client";

import { NotificationRow } from "@/components/notifications/notification-row";
import { CompactButton } from "@/components/ui/compact-button";
import { FilterChips } from "@/components/ui/filter-chips";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useNotificationsPage } from "@/hooks/notifications/use-notifications-page";
import "@/scss/components/notifications/notifications-page.scss";

export function NotificationsPage() {
  return (
    <main className="notifications_page">
      <NotificationsPanel />
    </main>
  );
}

export function NotificationsPanel() {
  const page = useNotificationsPage();

  return (
    <div className="notifications_page_column">
      <header className="notifications_page_header">
        <div className="notifications_page_heading">
          <h1 className="notifications_page_title">Notifications</h1>
          {page.unreadLabel && <span className="notifications_page_badge">{page.unreadLabel}</span>}
        </div>
        <CompactButton size="md" disabled={page.markAllDisabled} onClick={page.onMarkAllRead}>
          Mark all as read
        </CompactButton>
      </header>
      <FilterChips
        label="Filter notifications"
        chips={page.filters}
        selected={page.filter}
        onSelect={page.onFilterChange}
      />
      {page.loading && <SkeletonList count={6} shape="row" label="Loading notifications" />}
      {page.empty && <p className="notifications_page_empty">Nothing here yet. New activity shows up here.</p>}
      {page.items.length > 0 && (
        <ul className="notifications_page_list">
          {page.items.map((item) => (
            <NotificationRow key={item.id} notification={item} onFollowBack={page.onFollowBack} />
          ))}
        </ul>
      )}
    </div>
  );
}
