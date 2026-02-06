import type { MenuItem } from "@/components/ui/menu-button";
import { copyLink } from "@/lib/dom/copy-link";
import { postHref } from "@/lib/post/post-href";

/** The "More options" actions on a post. Hide and Report come back when the API has them. */
export function usePostMenu(postId: string): MenuItem[] {
  return [{ id: "copy", label: "Copy link", icon: "link", onSelect: () => void copyLink(postHref(postId)) }];
}
