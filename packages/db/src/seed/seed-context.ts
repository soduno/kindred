import type { PrismaClient } from "../generated/client.js";
import type { SeedRandom } from "./seed-random.js";

export interface SeedContext {
  db: PrismaClient;
  random: SeedRandom;
  /** Ids of the sample people, in the order of SEED_PEOPLE. */
  people: string[];
  /** Everyone who signed up for real; the sample people follow, message and react to them. */
  realUsers: string[];
}
