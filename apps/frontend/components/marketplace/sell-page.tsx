"use client";

import { CompactButton } from "@/components/ui/compact-button";
import { FileDrop } from "@/components/ui/file-drop";
import { FormError } from "@/components/ui/form-error";
import { IconButton } from "@/components/ui/icon-button";
import { IconLink } from "@/components/ui/icon-link";
import { SelectField } from "@/components/ui/select-field";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { TextLink } from "@/components/ui/text-link";
import { LISTING_DESCRIPTION_MAX, LISTING_TITLE_MAX } from "@/constants/marketplace/marketplace.constants";
import { useSellForm } from "@/hooks/marketplace/use-sell-form";
import "@/scss/components/marketplace/sell-page.scss";

export function SellPage() {
  const form = useSellForm();

  return (
    <main className="sell_page">
      <div className="sell_page_column">
        <header className="sell_page_top">
          <IconLink href={form.cancelHref} icon="chevron-left" label="Back to Marketplace" />
          <div>
            <h1 className="sell_page_title">Sell something</h1>
            <p className="sell_page_intro">People you follow see your listing first</p>
          </div>
        </header>
        <form className="sell_page_form" onSubmit={form.onSubmit}>
          <TextField
            label="Title"
            maxLength={LISTING_TITLE_MAX}
            placeholder="Analog polysynth, 37 keys"
            value={form.title}
            onChange={form.onTitleChange}
          />
          <div className="sell_page_pair">
            <TextField
              label="Price"
              inputMode="numeric"
              leadingText="kr"
              placeholder="1200"
              hint={form.priceHint}
              hintTone="error"
              value={form.price}
              onChange={form.onPriceChange}
            />
            <SelectField
              label="Category"
              options={form.categoryOptions}
              value={form.category}
              onChange={form.onCategoryChange}
            />
          </div>
          <div className="sell_page_pair">
            <SelectField
              label="Condition"
              options={form.conditionOptions}
              value={form.condition}
              onChange={form.onConditionChange}
            />
            <SelectField
              label="Delivery"
              options={form.deliveryOptions}
              value={form.delivery}
              onChange={form.onDeliveryChange}
            />
          </div>
          <TextField
            label="Where can buyers pick it up?"
            placeholder={form.placePlaceholder}
            value={form.place}
            onChange={form.onPlaceChange}
          />
          <TextArea
            label="Description"
            rows={5}
            maxLength={LISTING_DESCRIPTION_MAX}
            placeholder="Condition, what's included, why you're selling"
            value={form.description}
            onChange={form.onDescriptionChange}
          />
          <div className="sell_page_photos">
            {form.canAddPhotos && (
              <FileDrop label="Add photos" hint={form.photoHint} accept="image/*" multiple onFiles={form.onAddPhotos} />
            )}
            {form.photos.length > 0 && (
              <ul className="sell_page_thumbs">
                {form.photos.map((photo) => (
                  <li key={photo.id} className="sell_page_thumb">
                    {/* biome-ignore lint/performance/noImgElement: local object URLs skip next/image by design. */}
                    <img className="sell_page_image" src={photo.url} alt="" />
                    <span className="sell_page_remove">
                      <IconButton icon="close" aria-label="Remove photo" onClick={() => form.onRemovePhoto(photo.id)} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <FormError message={form.error} />
          <div className="sell_page_actions">
            <TextLink href={form.cancelHref}>Cancel</TextLink>
            <CompactButton type="submit" tone="brand" size="md" disabled={form.submitDisabled}>
              {form.submitLabel}
            </CompactButton>
          </div>
        </form>
      </div>
    </main>
  );
}
