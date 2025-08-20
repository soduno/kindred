import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/client.js";

export * from "./generated/client.js";

/** `max` is the pg pool size behind the driver adapter (per process). */
export function createPrismaClient(connectionString: string, max = 20): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max }) });
}
export { PrismaPg } from "@prisma/adapter-pg";
export { uuidv7 } from "./uuidv7.js";
