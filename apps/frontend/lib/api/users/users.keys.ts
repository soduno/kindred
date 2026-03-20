export const usersKeys = {
  all: ["users"] as const,
  suggestions: () => [...usersKeys.all, "suggestions"] as const,
};
