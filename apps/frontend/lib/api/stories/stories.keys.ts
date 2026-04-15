export const storiesKeys = {
  all: ["stories"] as const,
  groups: () => [...storiesKeys.all, "groups"] as const,
  mine: () => [...storiesKeys.all, "mine"] as const,
};
