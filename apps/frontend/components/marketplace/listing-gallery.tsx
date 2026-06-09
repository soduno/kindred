"use client";

import { Icon } from "@/components/ui/icon";
import { useListingGallery } from "@/hooks/marketplace/use-listing-gallery";
import type { ListingPhoto } from "@/types/marketplace";
import "@/scss/components/marketplace/listing-gallery.scss";

export function ListingGallery({ photos }: { photos: ListingPhoto[] }) {
  const gallery = useListingGallery(photos);

  return (
    <div className="listing_gallery">
      <figure className="listing_gallery_main">
        {gallery.current?.imageUrl ? (
          // biome-ignore lint/performance/noImgElement: local object URLs and API WebP images skip next/image by design.
          <img className="listing_gallery_image" src={gallery.current.imageUrl} alt={gallery.current.caption} />
        ) : (
          <>
            {gallery.current && <Icon name={gallery.current.icon} size="hero" />}
            <figcaption className="listing_gallery_caption">{gallery.current?.caption}</figcaption>
          </>
        )}
        <span className="listing_gallery_position">{gallery.position}</span>
        {gallery.hasMany && (
          <>
            <button
              type="button"
              className="listing_gallery_arrow"
              data-side="left"
              aria-label="Previous photo"
              onClick={gallery.onPrevious}
            >
              <Icon name="chevron-left" size="sm" />
            </button>
            <button
              type="button"
              className="listing_gallery_arrow"
              data-side="right"
              aria-label="Next photo"
              onClick={gallery.onNext}
            >
              <Icon name="chevron-right" size="sm" />
            </button>
          </>
        )}
      </figure>
      {gallery.hasMany && (
        <div className="listing_gallery_thumbs">
          {gallery.thumbs.map((thumb) => (
            <button
              key={thumb.key}
              type="button"
              className="listing_gallery_thumb"
              aria-label={thumb.label}
              aria-pressed={thumb.selected}
              onClick={thumb.onSelect}
            >
              {thumb.imageUrl ? (
                // biome-ignore lint/performance/noImgElement: local object URLs and API WebP images skip next/image by design.
                <img className="listing_gallery_thumb_image" src={thumb.imageUrl} alt="" />
              ) : (
                <Icon name={thumb.icon} size="lg" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
