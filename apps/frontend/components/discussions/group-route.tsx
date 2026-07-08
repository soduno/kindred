import { GroupPage } from "@/components/discussions/group-page";

/** Awaits the route params inside the page's Suspense boundary, so the shell can prerender. */
export async function GroupRoute({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  return <GroupPage groupId={groupId} />;
}
