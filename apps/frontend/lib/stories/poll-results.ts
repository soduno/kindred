import type { StoryFrame } from "@/types/stories";

export interface PollOption {
  label: string;
  percent: number;
  percentLabel: string;
  chosen: boolean;
}

/** Shares are only meaningful once the viewer has voted, so they stay at 0 until then. */
export function pollResults(frame: StoryFrame): PollOption[] {
  const voted = frame.myVote !== null;
  const total = frame.votes.reduce((sum, count) => sum + count, 0) || 1;

  return frame.options.map((label, index) => {
    const percent = voted ? Math.round(((frame.votes[index] ?? 0) * 100) / total) : 0;
    return { label, percent, percentLabel: voted ? `${percent}%` : "", chosen: frame.myVote === index };
  });
}
