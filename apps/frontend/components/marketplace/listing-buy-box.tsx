"use client";

import Link from "next/link";
import { CompactButton } from "@/components/ui/compact-button";
import { Icon } from "@/components/ui/icon";
import { PrimaryButton } from "@/components/ui/primary-button";
import { TextArea } from "@/components/ui/text-area";
import { useListingBuyBox } from "@/hooks/marketplace/use-listing-buy-box";
import type { ListingDetail } from "@/types/marketplace";
import "@/scss/components/marketplace/listing-buy-box.scss";

export function ListingBuyBox({ listing }: { listing: ListingDetail }) {
  const box = useListingBuyBox(listing);

  return (
    <section className="listing_buy_box" aria-labelledby="listing-title">
      <div className="listing_buy_box_badges">
        {box.followsSeller && (
          <span className="listing_buy_box_badge" data-tone="brand">
            You follow the seller
          </span>
        )}
        <span className="listing_buy_box_badge">{box.listedAgo}</span>
      </div>
      <h1 id="listing-title" className="listing_buy_box_title">
        {box.title}
      </h1>
      <p className="listing_buy_box_price">{box.price}</p>
      <p className="listing_buy_box_place">{box.place}</p>
      {box.sent && (
        <div className="listing_buy_box_sent" role="status">
          <p className="listing_buy_box_sent_title">{box.sentTitle}</p>
          <p className="listing_buy_box_sent_text">You'll get a notification when they reply.</p>
          {box.conversationHref && (
            <Link className="listing_buy_box_link" href={box.conversationHref}>
              Open conversation
            </Link>
          )}
        </div>
      )}
      {box.showForm && (
        <form className="listing_buy_box_form" onSubmit={box.onSubmit}>
          <TextArea label={box.messageLabel} rows={3} value={box.message} onChange={box.onMessageChange} />
          <div className="listing_buy_box_quick">
            {box.quickQuestions.map((item) => (
              <CompactButton key={item.question} onClick={item.onUse}>
                {item.question}
              </CompactButton>
            ))}
          </div>
          <PrimaryButton type="submit" disabled={box.sendDisabled}>
            {box.sendLabel}
          </PrimaryButton>
        </form>
      )}
      <div className="listing_buy_box_actions">
        <CompactButton size="md" aria-pressed={box.saved} onClick={box.onToggleSaved}>
          <Icon name="heart" size="sm" />
          {box.saveLabel}
        </CompactButton>
        <CompactButton size="md" onClick={box.onShare}>
          <Icon name="share" size="sm" />
          {box.shareLabel}
        </CompactButton>
      </div>
      <p className="listing_buy_box_tip">{box.safetyTip}</p>
    </section>
  );
}
