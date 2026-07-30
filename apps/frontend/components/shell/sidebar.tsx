"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { NotificationsPanel } from "@/components/notifications/notifications-page";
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
  const [panel, setPanel] = useState<"menu" | "notifications" | null>(null);
  const expanded = panel === "menu";
  const notificationsOpen = panel === "notifications";
  const bellButton = useRef<HTMLButtonElement>(null);
  const bell = (
    <>
      <Icon name="bell" size="md" />
      {sidebar.unreadNotifications > 0 && <span className="sidebar_bell_count">{sidebar.unreadNotifications}</span>}
    </>
  );
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <aside
      className="sidebar"
      data-expanded={panel !== null}
      data-panel={panel}
      onKeyDown={(event) => {
        if (panel && event.key === "Escape") {
          setPanel(null);
          (notificationsOpen ? bellButton : toggle).current?.focus();
        }
      }}
      onClickCapture={(event) => {
        if (event.target instanceof Element && event.target.closest("a[href]")) setPanel(null);
      }}
    >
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
          {bell}
        </Link>
        <button
          type="button"
          className="sidebar_bell"
          ref={bellButton}
          aria-label={notificationsOpen ? "Close notifications" : sidebar.notificationsLabel}
          aria-expanded={notificationsOpen}
          aria-controls="mobile-notifications"
          onClick={() => setPanel(notificationsOpen ? null : "notifications")}
        >
          {bell}
        </button>
        <button
          type="button"
          ref={toggle}
          className="sidebar_toggle"
          aria-expanded={expanded}
          aria-label={expanded ? "Close menu" : "Open menu"}
          aria-controls="app-navigation"
          onClick={() => setPanel(expanded ? null : "menu")}
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path
              strokeWidth="2"
              strokeLinecap="round"
              d={expanded ? "M5 5l14 14M5 19 19 5" : "M3 5h18M3 12h18M3 19h18"}
            />
          </svg>
        </button>
      </div>
      <section id="mobile-notifications" className="sidebar_notifications" aria-label="Notifications">
        {notificationsOpen && <NotificationsPanel />}
      </section>
      <div id="app-navigation" className="sidebar_body">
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
