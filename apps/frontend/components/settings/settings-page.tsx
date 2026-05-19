"use client";

import { AccountSettings } from "@/components/settings/account-settings";
import { FeedPreferences } from "@/components/settings/feed-preferences";
import { NotificationPreferences } from "@/components/settings/notification-preferences";
import { PrivacyPreferences } from "@/components/settings/privacy-preferences";
import { SecuritySettings } from "@/components/settings/security-settings";
import { SettingsNav } from "@/components/settings/settings-nav";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useSettingsPage } from "@/hooks/settings/use-settings-page";
import "@/scss/components/settings/settings-page.scss";

export function SettingsPage() {
  const page = useSettingsPage();

  return (
    <main className="settings_page">
      <div className="settings_page_column">
        <h1 className="settings_page_title">Settings</h1>
        <div className="settings_page_body">
          <SettingsNav sections={page.sections} onSelect={page.onSectionChange} />
          <div className="settings_page_content">
            {page.loading && <SkeletonList count={4} shape="row" label="Loading settings" />}
            {!page.loading && page.section === "account" && <AccountSettings />}
            {!page.loading && page.section === "privacy" && <PrivacyPreferences />}
            {!page.loading && page.section === "notifications" && <NotificationPreferences />}
            {!page.loading && page.section === "feed" && <FeedPreferences />}
            {!page.loading && page.section === "security" && <SecuritySettings />}
          </div>
        </div>
      </div>
    </main>
  );
}
