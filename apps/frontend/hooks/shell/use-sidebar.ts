import { usePathname } from "next/navigation";
import { NAV_ITEMS, type NavBadgeSource, NOTIFICATIONS_PATH } from "@/constants/shell/nav.constants";
import { useLogout } from "@/hooks/auth/use-logout";
import { useConnectionCounts } from "@/hooks/connections/use-connection-counts";
import { useLiveMessages } from "@/hooks/messages/use-live-messages";
import { useBadges } from "@/hooks/notifications/use-badges";
import { useLiveBadges } from "@/hooks/notifications/use-live-badges";
import { useLiveNotifications } from "@/hooks/notifications/use-live-notifications";
import { useLivePosts } from "@/hooks/realtime/use-live-posts";
import { useLiveReactions } from "@/hooks/realtime/use-live-reactions";
import { useMe } from "@/hooks/shell/use-me";
import { formatCount } from "@/lib/format/format-count";
import { isCurrentSection } from "@/lib/shell/is-current-section";

/** The sidebar is on every signed-in page, so it also holds the app-wide live listeners. */
export function useSidebar() {
  const pathname = usePathname();
  const me = useMe();
  const logout = useLogout();
  useLiveNotifications();
  useLiveBadges();
  useLiveMessages();
  useLiveReactions();
  useLivePosts();
  const badgeCounts = useBadges().data;
  const pendingRequests = useConnectionCounts((counts) => counts.requests).data ?? 0;
  const unreadNotifications = badgeCounts?.notifications ?? 0;

  const badges: Record<NavBadgeSource, number> = {
    connections: pendingRequests,
    messages: badgeCounts?.messages ?? 0,
  };

  const navItems = NAV_ITEMS.map((item) => ({
    ...item,
    current: isCurrentSection(pathname, item.href),
    badge: item.badge ? badges[item.badge] : 0,
  }));

  const profile = me.data && {
    name: me.data.name,
    handle: `@${me.data.handle}`,
    initials: me.data.initials,
    tone: me.data.tone,
    followers: formatCount(me.data.stats.followers),
    following: formatCount(me.data.stats.following),
  };

  return {
    profile,
    navItems,
    notificationsHref: NOTIFICATIONS_PATH,
    notificationsCurrent: pathname === NOTIFICATIONS_PATH,
    unreadNotifications,
    notificationsLabel: `Notifications, ${unreadNotifications} unread`,
    logoutDisabled: logout.isPending,
    logoutLabel: logout.isPending ? "Logging out…" : "Log out",
    onLogout: () => logout.mutate(),
  };
}
