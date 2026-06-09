import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import type { ListingCardView } from "@/lib/marketplace/to-listing-card";
import "@/scss/components/marketplace/listing-card.scss";

interface ListingCardProps {
  card: ListingCardView;
  onToggleSaved?: (listingId: string, saved: boolean) => void;
}

export function ListingCard({ card, onToggleSaved }: ListingCardProps) {
  return (
    <article className="listing_card">
      <Link className="listing_card_link" href={card.href}>
        <span className="listing_card_photo" data-tint={card.tint}>
          {card.imageUrl ? (
            // biome-ignore lint/performance/noImgElement: local object URLs and API WebP images skip next/image by design.
            <img className="listing_card_image" src={card.imageUrl} alt="" />
          ) : (
            <Icon name={card.icon} size="hero" />
          )}
          {card.followsSeller && <span className="listing_card_badge">You follow the seller</span>}
        </span>
        <span className="listing_card_body">
          <span className="listing_card_price">{card.price}</span>
          <span className="listing_card_title">{card.title}</span>
          <span className="listing_card_meta">{card.meta}</span>
        </span>
      </Link>
      {onToggleSaved && (
        <button
          type="button"
          className="listing_card_save"
          aria-pressed={card.saved}
          aria-label="Save listing"
          onClick={() => onToggleSaved(card.id, card.saved)}
        >
          <Icon name="heart" size="sm" />
        </button>
      )}
    </article>
  );
}
