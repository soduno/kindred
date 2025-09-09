/** "an_na" -> "%an\_na%" for ILIKE, so the user's _ and % match themselves. */
export function containsPattern(text: string): string {
  const escaped = text.replace(/[\\%_]/g, (char) => `\\${char}`);
  return `%${escaped}%`;
}
