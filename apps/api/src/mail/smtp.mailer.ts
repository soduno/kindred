import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from "@nestjs/common";
import { createTransport, type Transporter } from "nodemailer";
import type { SmtpConfig } from "../config/app.config.js";
import { Mailer, type MailMessage } from "./mailer.js";

const SMTPS_PORT = 465;
const SUBMISSION_PORT = 587;

/**
 * Sends through an SMTP server, e.g. smtp.simply.com. Port 465 is implicit TLS; 587 must upgrade
 * with STARTTLS. Port 25 is the server's own mail server (smtp.duun.me): plain text, no login.
 */
@Injectable()
export class SmtpMailer extends Mailer implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger("Mail");
  private readonly transport: Transporter;

  constructor(
    smtp: SmtpConfig,
    private readonly from: string,
  ) {
    super();
    this.transport = createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === SMTPS_PORT,
      requireTLS: smtp.port === SUBMISSION_PORT,
      auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
      pool: true,
    });
  }

  // A wrong password or host should show up at boot, not when the first user asks for a reset.
  async onModuleInit() {
    try {
      await this.transport.verify();
      this.log.log("SMTP connection OK");
    } catch (error) {
      this.log.error(`SMTP connection failed: ${(error as Error).message}`);
    }
  }

  async send({ to, subject, text }: MailMessage): Promise<void> {
    await this.transport.sendMail({ from: this.from, to, subject, text });
  }

  onModuleDestroy() {
    this.transport.close();
  }
}
