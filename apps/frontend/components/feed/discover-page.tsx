"use client";

import { Composer } from "@/components/feed/composer";
import { DiscoverAside } from "@/components/feed/discover-aside";
import { PostList } from "@/components/feed/post-list";
import { TabBar } from "@/components/ui/tab-bar";
import { useDiscoverPage } from "@/hooks/feed/use-discover-page";
import "@/scss/components/feed/discover-page.scss";

export function DiscoverPage() {
  const page = useDiscoverPage();

  return (
    <div className="discover_page">
      <main className="discover_page_main">
        <div className="discover_page_column">
          <header className="discover_page_header">
            <h1 className="discover_page_title">{page.heading}</h1>
            <p className="discover_page_subtitle">Here's what your people shared since yesterday</p>
          </header>
          <TabBar label="Feed" tabs={page.tabs} selected={page.tab} onSelect={page.onTabChange} />
          <Composer />
          <PostList tab={page.tab} />
        </div>
      </main>
      <DiscoverAside />
    </div>
  );
}
