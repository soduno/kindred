import { Avatar } from "@/components/ui/avatar";
import { PersonLink } from "@/components/ui/person-link";
import type { Seller } from "@/types/marketplace";
import "@/scss/components/marketplace/seller-card.scss";

export function SellerCard({ seller, href }: { seller: Seller; href: string | null }) {
  return (
    <section className="seller_card" aria-label="Seller">
      <div className="seller_card_who">
        <Avatar initials={seller.initials} tone={seller.tone} size="lg" ring="brand" online={seller.online} />
        <div className="seller_card_names">
          <p className="seller_card_name">
            <PersonLink href={href}>{seller.name}</PersonLink>
          </p>
          <p className="seller_card_meta">
            @{seller.handle} · Member since {seller.memberSince}
          </p>
        </div>
      </div>
      <p className="seller_card_stats">
        <span>{seller.ratingLabel}</span>
        <span>
          <strong className="seller_card_value">{seller.sold}</strong> sold
        </span>
        <span>{seller.replyTime}</span>
      </p>
    </section>
  );
}
