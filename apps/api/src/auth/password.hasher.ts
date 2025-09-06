import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { SCRYPT_KEYLEN, SCRYPT_PARAMS, SCRYPT_SALT_BYTES } from "./password.constants.js";

/** scrypt from node:crypto: memory-hard, no native addon to build in Docker. Format: scrypt$salt$key. */
@Injectable()
export class PasswordHasher {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(SCRYPT_SALT_BYTES);
    const key = await this.derive(password, salt);
    return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
  }

  async verify(password: string, stored: string): Promise<boolean> {
    const [algo, salt, key] = stored.split("$");
    if (algo !== "scrypt" || !salt || !key) return false;
    const expected = Buffer.from(key, "base64");
    const actual = await this.derive(password, Buffer.from(salt, "base64"));
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }

  private derive(password: string, salt: Buffer): Promise<Buffer> {
    return new Promise((resolve, reject) =>
      scrypt(password, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS, (err, key) => (err ? reject(err) : resolve(key))),
    );
  }
}
