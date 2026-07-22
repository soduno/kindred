import { randomBytes, scryptSync } from "node:crypto";

const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const SCRYPT_KEYLEN = 64;
const SCRYPT_SALT_BYTES = 16;
const RANDOM_PASSWORD_BYTES = 32;

/** For accounts nobody should be able to log in to with a password, like the demo ones. */
export function randomPassword(): string {
  return randomBytes(RANDOM_PASSWORD_BYTES).toString("base64url");
}

/** The API's PasswordHasher format and cost (scrypt$salt$key), so the sample people can sign in. */
export function hashPassword(password: string): string {
  const salt = randomBytes(SCRYPT_SALT_BYTES);
  const key = scryptSync(password, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}
