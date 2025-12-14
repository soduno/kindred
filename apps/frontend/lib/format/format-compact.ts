const compactFormat = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

/** 12401 → "12.4K" style counts for tight spaces like cards and tabs. */
export function formatCompact(value: number): string {
  return compactFormat.format(value).toLowerCase();
}
