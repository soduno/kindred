import { Global, Module } from "@nestjs/common";
import { AppConfig } from "../config/app.config.js";
import { ConsoleMailer } from "./console.mailer.js";
import { Mailer } from "./mailer.js";
import { SmtpMailer } from "./smtp.mailer.js";

/** Real email when SMTP is configured; otherwise emails are printed to the log. */
@Global()
@Module({
  providers: [
    {
      provide: Mailer,
      inject: [AppConfig],
      useFactory: (config: AppConfig) =>
        config.smtp ? new SmtpMailer(config.smtp, config.mailFrom) : new ConsoleMailer(config),
    },
  ],
  exports: [Mailer],
})
export class MailModule {}
