import { useState } from "react";
import type { ListingPhoto } from "@/types/marketplace";

export function useListingGallery(photos: ListingPhoto[]) {
  const [index, setIndex] = useState(0);
  const count = photos.length;
  const current = photos[index] ?? photos[0];

  return {
    current,
    position: `${index + 1} / ${count}`,
    hasMany: count > 1,
    thumbs: photos.map((photo, photoIndex) => ({
      ...photo,
      key: `${photo.caption}-${photoIndex}`,
      label: `Photo ${photoIndex + 1}`,
      selected: photoIndex === index,
      onSelect: () => setIndex(photoIndex),
    })),
    onPrevious: () => setIndex((value) => (value + count - 1) % count),
    onNext: () => setIndex((value) => (value + 1) % count),
  };
}
