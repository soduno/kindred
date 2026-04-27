import { StoryViewer } from "@/components/stories/story-viewer";

/** Awaits the route params inside the page's Suspense boundary, so the shell can prerender. */
export async function StoryRoute({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  return <StoryViewer userId={userId} />;
}
