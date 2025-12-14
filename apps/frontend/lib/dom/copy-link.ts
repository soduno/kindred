/** Copies an app path as a full URL. */
export function copyLink(path: string): Promise<void> {
  return navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
}
