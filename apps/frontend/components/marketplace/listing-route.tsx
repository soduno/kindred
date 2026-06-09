import { ListingPage } from "@/components/marketplace/listing-page";

/** Awaits the route params inside the page's Suspense boundary, so the shell can prerender. */
export async function ListingRoute({ params }: { params: Promise<{ listingId: string }> }) {
  const { listingId } = await params;
  return <ListingPage listingId={listingId} />;
}
