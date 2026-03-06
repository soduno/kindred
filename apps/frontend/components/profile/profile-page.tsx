"use client";

import { ProfileHeader } from "@/components/profile/profile-header";
import { WallFeed } from "@/components/profile/wall-feed";
import { WallSettingsPanel } from "@/components/profile/wall-settings-panel";
import { TabBar } from "@/components/ui/tab-bar";
import { useProfilePage } from "@/hooks/profile/use-profile-page";
import "@/scss/components/profile/profile-page.scss";

export function ProfilePage() {
  const page = useProfilePage();

  return (
    <main className="profile_page">
      <section className="profile_page_card">
        <ProfileHeader />
        <TabBar label="Profile" tabs={page.tabs} selected={page.tab} onSelect={page.onTabChange} inset />
      </section>
      <div className="profile_page_body">
        <WallFeed tab={page.tab} />
        <WallSettingsPanel />
      </div>
    </main>
  );
}
