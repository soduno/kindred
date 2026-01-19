export type AvatarTone =
  | "rose"
  | "slate"
  | "plum"
  | "sand"
  | "brand"
  | "brand-deep"
  | "brand-pale"
  | "wine"
  | "steel"
  | "field";

export interface Person {
  id: string;
  name: string;
  initials: string;
  tone: AvatarTone;
}

export interface CurrentUser extends Person {
  handle: string;
  city: string;
  bio: string;
  stats: { posts: number; followers: number; following: number };
}
