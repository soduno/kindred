import type { Metadata } from "next";
import { Suspense } from "react";
import { MessagesPage } from "@/components/messages/messages-page";
import { SkeletonList } from "@/components/ui/skeleton-list";

export const metadata: Metadata = { title: "Messages · SoMe" };

export default function MessagesRoute() {
  return (
    <Suspense fallback={<SkeletonList count={5} shape="row" label="Loading messages" />}>
      <MessagesPage />
    </Suspense>
  );
}
