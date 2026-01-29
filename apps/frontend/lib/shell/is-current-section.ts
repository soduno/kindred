/** A nav item is current on its own page and on every page below it ("/discussions/backend-builders"). */
export function isCurrentSection(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
