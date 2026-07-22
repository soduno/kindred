/**
 * Every seeded account has an email on this domain (never a real one, so no mail goes out); a re-run
 * deletes them all first, also the ones from before it was renamed from seed.kindred.local.
 */
export const SEED_EMAIL_DOMAIN = "kindred.local";
/** Development only: short on purpose, and below the sign-up minimum, so it never ends up on a real account. */
export const SEED_PASSWORD = "1234";
export const SEED_RANDOM_SEED = 20261211;

/** The demo accounts' emails; the .invalid domain never receives mail. */
export const DEMO_EMAIL_DOMAIN = "demo.invalid";
/** The communities from the discussions migration; a demo reset deletes any a guest started. */
export const REFERENCE_COMMUNITY_SLUGS = [
  "backend-builders",
  "interface-nerds",
  "bedroom-producers",
  "nordic-light",
  "copenhagen-makers",
];
