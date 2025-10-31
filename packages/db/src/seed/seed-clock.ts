import { uuidv7 } from "../uuidv7.js";

const HOUR_MS = 3_600_000;
const NOW = Date.now();

export interface Stamp {
  id: string;
  createdAt: Date;
}

/** An id and a timestamp from the same moment, so UUIDv7 order matches creation order. */
export function hoursAgo(hours: number): Stamp {
  const ms = Math.round(NOW - hours * HOUR_MS);
  return { id: uuidv7(ms), createdAt: new Date(ms) };
}

export function dateHoursAgo(hours: number): Date {
  return new Date(Math.round(NOW - hours * HOUR_MS));
}

export function hoursSince(date: Date): number {
  return (NOW - date.getTime()) / HOUR_MS;
}
