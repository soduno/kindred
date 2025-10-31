export interface SeedPerson {
  handle: string;
  displayName: string;
  bio: string;
  location: string;
}

export const SEED_PEOPLE: SeedPerson[] = [
  {
    handle: "maja_holm",
    displayName: "Maja Holm",
    bio: "Product designer. Collects film cameras and houseplants.",
    location: "Nørrebro, Copenhagen",
  },
  {
    handle: "jonas_bk",
    displayName: "Jonas Bech",
    bio: "Backend at a fintech. Postgres is my love language.",
    location: "Vesterbro, Copenhagen",
  },
  {
    handle: "freja_lind",
    displayName: "Freja Lind",
    bio: "Photographer chasing the blue hour.",
    location: "Aarhus",
  },
  {
    handle: "oskar_n",
    displayName: "Oskar Nielsen",
    bio: "Makes beats at night, fixes bikes by day.",
    location: "Amager, Copenhagen",
  },
  {
    handle: "ida_sk",
    displayName: "Ida Skov",
    bio: "Frontend developer. Accessibility nerd. Runs on oat lattes.",
    location: "Frederiksberg",
  },
  {
    handle: "emil_dahl",
    displayName: "Emil Dahl",
    bio: "Cyclist, home cook, occasional synth hoarder.",
    location: "Østerbro, Copenhagen",
  },
  {
    handle: "sofie_r",
    displayName: "Sofie Rasmussen",
    bio: "Ceramics on weekends, UX research on weekdays.",
    location: "Odense",
  },
  {
    handle: "lucas_vang",
    displayName: "Lucas Vang",
    bio: "Building things with TypeScript and too much coffee.",
    location: "Nordvest, Copenhagen",
  },
  {
    handle: "clara_moe",
    displayName: "Clara Moe",
    bio: "Analog photography and long walks by the harbour.",
    location: "Christianshavn, Copenhagen",
  },
];
