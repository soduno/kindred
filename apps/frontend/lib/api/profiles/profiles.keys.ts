export const profilesKeys = {
  all: ["profiles"] as const,
  detail: (handle: string) => [...profilesKeys.all, handle] as const,
};
