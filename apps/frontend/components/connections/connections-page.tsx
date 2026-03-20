"use client";

import { ConnectionRowItem } from "@/components/connections/connection-row-item";
import { SearchField } from "@/components/ui/search-field";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { TabBar } from "@/components/ui/tab-bar";
import { useConnectionsPage } from "@/hooks/connections/use-connections-page";
import "@/scss/components/connections/connections-page.scss";

export function ConnectionsPage() {
  const page = useConnectionsPage();

  return (
    <main className="connections_page">
      <div className="connections_page_column">
        <header>
          <h1 className="connections_page_title">Connections</h1>
          <p className="connections_page_intro">People you follow, people who follow you, and requests</p>
        </header>
        <TabBar label="Connections" tabs={page.tabs} selected={page.tab} onSelect={page.onTabChange} />
        <SearchField
          label="Search people"
          placeholder="Search by name or @handle"
          value={page.search}
          onChange={page.onSearchChange}
        />
        {page.note && <p className="connections_page_note">{page.note}</p>}
        {page.loading && <SkeletonList count={5} shape="row" label="Loading connections" />}
        {page.empty && <p className="connections_page_empty">Nobody here yet.</p>}
        {page.rows.length > 0 && (
          <ul className="connections_page_list">
            {page.rows.map((row) => (
              <ConnectionRowItem key={row.id} row={row} onToggleFollow={page.onToggleFollow} onAnswer={page.onAnswer} />
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
