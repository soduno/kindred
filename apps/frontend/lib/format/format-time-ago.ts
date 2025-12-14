const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const WEEK_MS = 7 * DAY_MS;

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

/** "now", "12 min", "3 h", "2 d", "5 w", then the date ("4 Nov"); short, like the feed shows it. */
export function formatTimeAgo(iso: string, now = Date.now()): string {
  const elapsed = Math.max(0, now - new Date(iso).getTime());
  if (elapsed < MINUTE_MS) return "now";
  if (elapsed < HOUR_MS) return `${Math.floor(elapsed / MINUTE_MS)} min`;
  if (elapsed < DAY_MS) return `${Math.floor(elapsed / HOUR_MS)} h`;
  if (elapsed < WEEK_MS) return `${Math.floor(elapsed / DAY_MS)} d`;
  if (elapsed < 8 * WEEK_MS) return `${Math.floor(elapsed / WEEK_MS)} w`;
  return DATE_FORMAT.format(new Date(iso));
}
