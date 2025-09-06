import { PRISMA_UNIQUE_VIOLATION } from "./auth.constants.js";

interface PrismaError {
  code?: string;
  meta?: unknown;
}

/**
 * Tells which of the user's unique fields a failed write collided with, or null if the error
 * wasn't a unique violation. Prisma reports the column in different places depending on the
 * driver adapter, so we just look for the name in the error details.
 */
export function takenField(error: unknown): "email" | "handle" | null {
  const { code, meta } = error as PrismaError;
  if (code !== PRISMA_UNIQUE_VIOLATION) return null;

  const details = JSON.stringify(meta ?? {});
  return details.includes("email") ? "email" : "handle";
}
