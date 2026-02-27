/** A person's public profile, by handle. */
export function handleHref(handle: string): string {
  return `/u/${handle}`;
}
