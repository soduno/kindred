import { AFTERNOON_ENDS_AT_HOUR, MORNING_ENDS_AT_HOUR } from "@/constants/feed/feed.constants";

export function greeting(hour: number, firstName: string): string {
  if (hour < MORNING_ENDS_AT_HOUR) return `Good morning, ${firstName}`;
  if (hour < AFTERNOON_ENDS_AT_HOUR) return `Good afternoon, ${firstName}`;
  return `Good evening, ${firstName}`;
}
