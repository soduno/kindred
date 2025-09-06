import type { ScryptOptions } from "node:crypto";

/** scrypt cost: ~50 ms per hash on a modern core; raise N as hardware improves. */
export const SCRYPT_PARAMS: ScryptOptions = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export const SCRYPT_KEYLEN = 64;
export const SCRYPT_SALT_BYTES = 16;
