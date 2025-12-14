const priceFormat = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 0 });

/** Prices are whole kroner, shown the Danish way: 3200 → "3.200 kr". */
export function formatPrice(kroner: number): string {
  return `${priceFormat.format(kroner)} kr`;
}
