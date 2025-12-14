const CLOCK_FORMAT = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

/** "14:05", the time a message was sent. */
export function formatClock(iso: string): string {
  return CLOCK_FORMAT.format(new Date(iso));
}
