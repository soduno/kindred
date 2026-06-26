"use client";

import { CreateGroupForm } from "@/components/discussions/create-group-form";
import { GroupGrid } from "@/components/discussions/group-grid";
import { HubAside } from "@/components/discussions/hub-aside";
import { HubFeed } from "@/components/discussions/hub-feed";
import { MyGroupsList } from "@/components/discussions/my-groups-list";
import { CompactButton } from "@/components/ui/compact-button";
import { Dialog } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { SearchField } from "@/components/ui/search-field";
import { TabBar } from "@/components/ui/tab-bar";
import { useDiscussionsPage } from "@/hooks/discussions/use-discussions-page";
import "@/scss/components/discussions/discussions-page.scss";

export function DiscussionsPage() {
  const page = useDiscussionsPage();

  return (
    <main className="discussions_page">
      <div className="discussions_page_column">
        <header className="discussions_page_header">
          <div>
            <h1 className="discussions_page_title">Discussions</h1>
            <p className="discussions_page_intro">
              Join groups around what you care about and follow what happens in them
            </p>
          </div>
          <div className="discussions_page_tools">
            <SearchField
              label="Search groups"
              placeholder="Search groups"
              value={page.search}
              onChange={page.onSearchChange}
            />
            <CompactButton tone="brand" size="md" onClick={page.onOpenCreate}>
              <Icon name="plus" size="sm" />
              Create group
            </CompactButton>
            <Dialog open={page.createOpen} title="Create group" onClose={page.onCloseCreate}>
              <CreateGroupForm />
            </Dialog>
          </div>
        </header>
        <TabBar label="Discussions" tabs={page.tabs} selected={page.tab} onSelect={page.onTabChange} />
        <div className="discussions_page_body">
          <div className="discussions_page_main">
            {page.tab === "feed" && <HubFeed />}
            {page.tab === "discover" && (
              <GroupGrid search={page.search} category={page.category} onCategoryChange={page.onCategoryChange} />
            )}
            {page.tab === "mine" && <MyGroupsList />}
          </div>
          <HubAside onShowMine={page.onShowMine} />
        </div>
      </div>
    </main>
  );
}
