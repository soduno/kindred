import type { Metadata } from "next";
import { StoryViewer } from "@/components/stories/story-viewer";

export const metadata: Metadata = { title: "Stories · SoMe" };

export default function StoriesRoute() {
  return <StoryViewer userId={null} />;
}
