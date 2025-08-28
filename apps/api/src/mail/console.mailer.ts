import { Injectable, Logger } from "@nestjs/common";
import { AppConfig } from "../config/app.config.js";
import { Mailer, type MailMessage } from "./mailer.js";

/** Development transport: prints the email (and so the reset link) to the API log. */
@Injectable()
export class ConsoleMailer extends Mailer {
  private readonly log = new Logger("Mail");

  constructor(private readonly config: AppConfig) {
    super();
  }

  async send({ to, subject, text }: MailMessage): Promise<void> {
    this.log.log(`From: ${this.config.mailFrom}\nTo: ${to}\nSubject: ${subject}\n\n${text}`);
  }
}
