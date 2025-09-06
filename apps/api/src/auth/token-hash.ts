import { createHash } from "node:crypto";

/** Refresh tokens are stored as SHA-256 hashes, so a database leak can't be replayed. */
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
