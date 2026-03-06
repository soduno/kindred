import { PublicProfilePage } from "@/components/profile/public-profile-page";

/** Awaits the route params inside the page's Suspense boundary, so the shell can prerender. */
export async function PublicProfileRoute({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  return <PublicProfilePage handle={decodeURIComponent(handle)} />;
}
