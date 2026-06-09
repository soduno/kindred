"use client";

import Link from "next/link";
import { ListingBuyBox } from "@/components/marketplace/listing-buy-box";
import { ListingCard } from "@/components/marketplace/listing-card";
import { ListingGallery } from "@/components/marketplace/listing-gallery";
import { SellerCard } from "@/components/marketplace/seller-card";
import { IconLink } from "@/components/ui/icon-link";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useListingPage } from "@/hooks/marketplace/use-listing-page";
import "@/scss/components/marketplace/listing-page.scss";

export function ListingPage({ listingId }: { listingId: string }) {
  const page = useListingPage(listingId);

  return (
    <main className="listing_page">
      <div className="listing_page_column">
        <nav className="listing_page_crumbs" aria-label="Breadcrumb">
          <IconLink href={page.backHref} icon="chevron-left" label="Back to Marketplace" />
          <Link className="listing_page_crumb" href={page.backHref}>
            Marketplace
          </Link>
          <span>/</span>
          <span>{page.categoryLabel}</span>
        </nav>
        {page.loading && <SkeletonList count={2} shape="card" label="Loading listing" />}
        {page.missing && <p className="listing_page_empty">This listing is gone. It may have been sold.</p>}
        {page.listing && (
          <>
            <div className="listing_page_body">
              <div className="listing_page_main">
                <ListingGallery photos={page.listing.photos} />
                <section className="listing_page_description" aria-labelledby="listing-description">
                  <h2 id="listing-description" className="listing_page_section_title">
                    Description
                  </h2>
                  {page.listing.description.map((paragraph) => (
                    <p key={paragraph} className="listing_page_text">
                      {paragraph}
                    </p>
                  ))}
                  <dl className="listing_page_details">
                    {page.listing.details.map((detail) => (
                      <div key={detail.label}>
                        <dt className="listing_page_detail_label">{detail.label}</dt>
                        <dd className="listing_page_detail_value">{detail.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </div>
              <aside className="listing_page_aside" aria-label="Buy">
                <ListingBuyBox listing={page.listing} />
                <SellerCard seller={page.listing.seller} href={page.sellerHref} />
              </aside>
            </div>
            {page.similar.length > 0 && (
              <section className="listing_page_similar" aria-labelledby="listing-similar">
                <div className="listing_page_similar_head">
                  <h2 id="listing-similar" className="listing_page_section_title">
                    Similar items nearby
                  </h2>
                  <Link className="listing_page_crumb" href={page.backHref}>
                    See all
                  </Link>
                </div>
                <div className="listing_page_similar_grid">
                  {page.similar.map((card) => (
                    <ListingCard key={card.id} card={card} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
