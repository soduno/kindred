"use client";

import { ListingCard } from "@/components/marketplace/listing-card";
import { CompactButton } from "@/components/ui/compact-button";
import { CompactLink } from "@/components/ui/compact-link";
import { FilterChips } from "@/components/ui/filter-chips";
import { Icon } from "@/components/ui/icon";
import { SearchField } from "@/components/ui/search-field";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useMarketplacePage } from "@/hooks/marketplace/use-marketplace-page";
import "@/scss/components/marketplace/marketplace-page.scss";

export function MarketplacePage() {
  const page = useMarketplacePage();

  return (
    <main className="marketplace_page">
      <div className="marketplace_page_column">
        <header className="marketplace_page_header">
          <div>
            <h1 className="marketplace_page_title">Marketplace</h1>
            <p className="marketplace_page_intro">Buy and sell with people you follow and people nearby</p>
          </div>
          <div className="marketplace_page_actions">
            <CompactButton size="md" aria-pressed={page.savedOnly} onClick={page.onToggleSavedOnly}>
              {page.savedLabel}
            </CompactButton>
            <CompactLink href={page.sellHref} tone="brand">
              Sell something
            </CompactLink>
          </div>
        </header>
        <div className="marketplace_page_search">
          <SearchField
            label="Search marketplace"
            placeholder="Search for synths, bikes, chairs…"
            value={page.search}
            onChange={page.onSearchChange}
          />
          {page.locationLabel && (
            <p className="marketplace_page_location">
              <Icon name="map-pin" size="sm" />
              {page.locationLabel}
            </p>
          )}
        </div>
        <FilterChips
          label="Categories"
          chips={page.categories}
          selected={page.category}
          onSelect={page.onCategoryChange}
        />
        {page.loading && <SkeletonList count={4} shape="card" label="Loading listings" />}
        {page.empty && <p className="marketplace_page_empty">{page.emptyText}</p>}
        <div className="marketplace_page_grid">
          {page.cards.map((card) => (
            <ListingCard key={card.id} card={card} onToggleSaved={page.onToggleSaved} />
          ))}
        </div>
      </div>
    </main>
  );
}
