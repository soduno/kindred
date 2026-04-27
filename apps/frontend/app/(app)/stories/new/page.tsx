import type { Metadata } from "next";
import { CreateStoryPage } from "@/components/stories/create-story-page";

export const metadata: Metadata = { title: "Create story · SoMe" };

export default function CreateStoryRoute() {
  return <CreateStoryPage />;
}
