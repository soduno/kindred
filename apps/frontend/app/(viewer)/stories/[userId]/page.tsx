import type { Metadata } from "next";
import { Suspense } from "react";
import { StoryRoute } from "@/components/stories/story-route";

export const metadata: Metadata = { title: "Stories · SoMe" };

export default function UserStoriesRoute({ params }: PageProps<"/stories/[userId]">) {
  return (
    <Suspense>
      <StoryRoute params={params} />
    </Suspense>
  );
}
