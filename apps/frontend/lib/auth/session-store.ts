import type { Session } from "@some/contracts";

type Listener = () => void;

/** The signed-in session lives in memory only; the refresh cookie brings it back after a reload. */
export class SessionStore {
  private session: Session | null = null;
  private readonly listeners = new Set<Listener>();

  get = (): Session | null => this.session;

  set = (session: Session | null): void => {
    this.session = session;
    for (const listener of this.listeners) listener();
  };

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
}
