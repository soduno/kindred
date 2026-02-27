import { PostPage } from "@/components/post/post-page";

/** Awaits the route params inside the page's Suspense boundary, so the shell can prerender. */
export async function PostRoute({ params }: { params: Promise<{ postId: string }> }) {
  const { postId } = await params;
  return <PostPage postId={postId} />;
}
