export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

/**
 * Sends account email. An abstract class so it doubles as the injection token: production binds a
 * real provider, development logs, tests capture.
 */
export abstract class Mailer {
  abstract send(message: MailMessage): Promise<void>;
}
