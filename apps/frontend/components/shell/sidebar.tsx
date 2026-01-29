"use client";

import Link from "next/link";
import { SidebarNav } from "@/components/shell/sidebar-nav";
import { SidebarProfile } from "@/components/shell/sidebar-profile";
import { GhostButton } from "@/components/ui/ghost-button";
import { Icon } from "@/components/ui/icon";
import { PrimaryLink } from "@/components/ui/primary-link";
import { NEW_POST_PATH } from "@/constants/shell/nav.constants";
import { useSidebar } from "@/hooks/shell/use-sidebar";
import "@/scss/components/shell/sidebar.scss";

export function Sidebar() {
  const sidebar = useSidebar();

  return (
    <aside className="sidebar">
      <div className="sidebar_top">
        <span className="sidebar_logo">
          <Icon name="logo" size="md" />
        </span>
        <span className="sidebar_name">Kindred</span>
        <Link
          className="sidebar_bell"
          href={sidebar.notificationsHref}
          aria-label={sidebar.notificationsLabel}
          aria-current={sidebar.notificationsCurrent ? "page" : undefined}
        >
          <Icon name="bell" size="md" />
          {sidebar.unreadNotifications > 0 && <span className="sidebar_bell_count">{sidebar.unreadNotifications}</span>}
        </Link>
      </div>
      <div className="sidebar_body">
        {sidebar.profile && <SidebarProfile {...sidebar.profile} />}
        <SidebarNav items={sidebar.navItems} />
        <div className="sidebar_actions">
          <PrimaryLink href={NEW_POST_PATH}>New post</PrimaryLink>
          <GhostButton onClick={sidebar.onLogout} disabled={sidebar.logoutDisabled}>
            <Icon name="log-out" size="sm" />
            {sidebar.logoutLabel}
          </GhostButton>
        </div>
      </div>
    </aside>
  );
}
