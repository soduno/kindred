export const settingsKeys = {
  all: ["settings"] as const,
  detail: () => [...settingsKeys.all, "detail"] as const,
  account: () => [...settingsKeys.all, "account"] as const,
  sessions: () => [...settingsKeys.all, "sessions"] as const,
};
