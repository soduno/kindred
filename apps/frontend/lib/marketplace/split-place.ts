/** "Nørrebro, Copenhagen" → area and city; without a comma the city is the default one. */
export function splitPlace(place: string, defaultCity: string): { area: string; city: string } {
  const [area = "", ...rest] = place.split(",").map((part) => part.trim());
  const city = rest.join(", ");
  return { area, city: city.length >= 2 ? city : defaultCity };
}
