export const authKeys = {
  all: ["auth"] as const,
  demoAccounts: () => [...authKeys.all, "demo-accounts"] as const,
};
