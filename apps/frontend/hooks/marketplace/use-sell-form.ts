import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, useState } from "react";
import {
  CONDITION_OPTIONS,
  DELIVERY_OPTIONS,
  HOME_AREA,
  LISTING_CATEGORIES,
  LISTING_PHOTO_MAX,
  LISTING_PRICE_MAX,
  MARKETPLACE_PATH,
  ORE_PER_KRONE,
} from "@/constants/marketplace/marketplace.constants";
import { useCreateListing } from "@/hooks/marketplace/use-create-listing";
import { formErrorMessage } from "@/lib/api/form-error-message";
import { listingHref } from "@/lib/marketplace/listing-routes";
import { splitPlace } from "@/lib/marketplace/split-place";
import type { ListingCategory } from "@/types/marketplace";

type FieldChange = ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;

interface DraftPhoto {
  id: string;
  file: File;
  /** A local object URL for the thumbnail until the listing is published. */
  url: string;
}

const CATEGORY_OPTIONS = LISTING_CATEGORIES.filter((item) => item.id !== "all").map((item) => ({
  value: item.id,
  label: item.label,
}));

function isCategory(value: string): value is ListingCategory {
  return CATEGORY_OPTIONS.some((option) => option.value === value);
}

export function useSellForm() {
  const router = useRouter();
  const createListing = useCreateListing();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<ListingCategory>("music");
  const [place, setPlace] = useState("");
  const [condition, setCondition] = useState(CONDITION_OPTIONS[1]?.value ?? "");
  const [delivery, setDelivery] = useState(DELIVERY_OPTIONS[0]?.value ?? "");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);

  function addPhotos(files: File[]) {
    const added = files.map((file) => ({
      id: `${file.name}-${file.lastModified}`,
      file,
      url: URL.createObjectURL(file),
    }));
    setPhotos((current) => [...current, ...added].slice(0, LISTING_PHOTO_MAX));
  }

  function removePhoto(photoId: string) {
    setPhotos((current) => current.filter((photo) => photo.id !== photoId));
  }

  const priceValue = Number.parseInt(price, 10);
  const priceValid = Number.isInteger(priceValue) && priceValue >= 0 && priceValue <= LISTING_PRICE_MAX;
  const canSubmit = title.trim().length >= 3 && priceValid && place.trim().length >= 2;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    const { area, city } = splitPlace(place, HOME_AREA);
    createListing.mutate(
      {
        title: title.trim(),
        priceAmount: priceValue * ORE_PER_KRONE,
        category,
        area,
        city,
        condition,
        delivery,
        description: description.trim(),
        photos: photos.map((photo) => photo.file),
      },
      { onSuccess: (listing) => router.push(listingHref(listing.id)) },
    );
  }

  return {
    title,
    price,
    category,
    place,
    condition,
    delivery,
    description,
    photos,
    canAddPhotos: photos.length < LISTING_PHOTO_MAX,
    photoHint: `${photos.length} of ${LISTING_PHOTO_MAX} · JPG, PNG or WebP`,
    onAddPhotos: addPhotos,
    onRemovePhoto: removePhoto,
    categoryOptions: CATEGORY_OPTIONS,
    conditionOptions: CONDITION_OPTIONS,
    deliveryOptions: DELIVERY_OPTIONS,
    placePlaceholder: `Nørrebro, ${HOME_AREA}`,
    priceHint: price && !priceValid ? "Use whole kroner, like 1200" : undefined,
    error: createListing.isError ? formErrorMessage(createListing.error) : null,
    cancelHref: MARKETPLACE_PATH,
    submitDisabled: !canSubmit || createListing.isPending,
    submitLabel: createListing.isPending ? "Publishing…" : "Publish listing",
    onTitleChange: (event: FieldChange) => setTitle(event.target.value),
    onPriceChange: (event: FieldChange) => setPrice(event.target.value.replace(/\D/g, "")),
    onCategoryChange: (event: FieldChange) => {
      if (isCategory(event.target.value)) setCategory(event.target.value);
    },
    onPlaceChange: (event: FieldChange) => setPlace(event.target.value),
    onConditionChange: (event: FieldChange) => setCondition(event.target.value),
    onDeliveryChange: (event: FieldChange) => setDelivery(event.target.value),
    onDescriptionChange: (event: FieldChange) => setDescription(event.target.value),
    onSubmit: submit,
  };
}
