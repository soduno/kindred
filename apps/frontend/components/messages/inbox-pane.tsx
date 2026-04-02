"use client";

import { InboxRowButton } from "@/components/messages/inbox-row-button";
import { NewMessagePicker } from "@/components/messages/new-message-picker";
import { Dialog } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { SearchField } from "@/components/ui/search-field";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useInboxPane } from "@/hooks/messages/use-inbox-pane";
import "@/scss/components/messages/inbox-pane.scss";

interface InboxPaneProps {
  selectedId: string | null;
  onSelect: (threadId: string) => void;
}

export function InboxPane({ selectedId, onSelect }: InboxPaneProps) {
  const pane = useInboxPane(selectedId, onSelect);

  return (
    <section className="inbox_pane" aria-labelledby="inbox-pane-title">
      <div className="inbox_pane_head">
        <div className="inbox_pane_top">
          <h1 id="inbox-pane-title" className="inbox_pane_title">
            Messages
          </h1>
          <IconButton icon="pencil" aria-label="New message" tone="brand" onClick={pane.onOpenComposer} />
        </div>
        <SearchField label="Search messages" placeholder="Search" value={pane.search} onChange={pane.onSearchChange} />
      </div>
      <div className="inbox_pane_list">
        {pane.loading && <SkeletonList count={5} shape="row" label="Loading conversations" />}
        {pane.empty && <p className="inbox_pane_empty">{pane.emptyText}</p>}
        {pane.rows.map((row) => (
          <InboxRowButton key={row.id} row={row} onSelect={onSelect} />
        ))}
      </div>
      <Dialog open={pane.composing} title="New message" onClose={pane.onCloseComposer}>
        <NewMessagePicker onStarted={pane.onStarted} />
      </Dialog>
    </section>
  );
}
