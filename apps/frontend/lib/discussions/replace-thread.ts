import type { GroupThread } from "@/types/discussions";

export function replaceThread(
  threads: GroupThread[] | undefined,
  threadId: string,
  change: (thread: GroupThread) => GroupThread,
): GroupThread[] | undefined {
  return threads?.map((thread) => (thread.id === threadId ? change(thread) : thread));
}
