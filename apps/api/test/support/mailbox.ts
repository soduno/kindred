import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { vi } from "vitest";
import { Mailer, type MailMessage } from "../../src/mail/mailer.js";
import { eventually } from "./eventually.js";

const delivered: MailMessage[] = [];

/** Every test app keeps its emails here instead of sending them, whatever SMTP the .env points at. */
export function captureMail(app: NestFastifyApplication): void {
  vi.spyOn(app.get(Mailer), "send").mockImplementation(async (message) => {
    delivered.push(message);
  });
}

export function mailsTo(email: string): MailMessage[] {
  return delivered.filter((message) => message.to === email);
}

/**
 * The token in the newest link to `path` mailed to `email`. Emails go out after the response, so it
 * waits; pass `previous` to wait for a newer link than that one.
 */
export function mailedToken(email: string, path: "/activate" | "/reset-password", previous?: string): Promise<string> {
  const pattern = new RegExp(`${path}\\?token=([\\w-]+)`);
  return eventually(async () => {
    const token = mailsTo(email)
      .map((message) => message.text.match(pattern)?.[1])
      .filter((match) => match !== undefined)
      .at(-1);
    if (!token || token === previous) throw new Error(`No new ${path} link mailed to ${email}`);
    return token;
  });
}
