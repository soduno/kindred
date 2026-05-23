import { type ChangeEvent, type FormEvent, useState } from "react";
import { QUICK_QUESTIONS, SAFETY_TIP } from "@/constants/marketplace/marketplace.constants";
import { messageHref } from "@/constants/messages/messages.constants";
import { SHARE_CONFIRM_MS } from "@/constants/wall/wall.constants";
import { useSession } from "@/hooks/auth/use-session";
import { useContactSeller } from "@/hooks/marketplace/use-contact-seller";
import { useSetSaved } from "@/hooks/marketplace/use-set-saved";
import { formatPrice } from "@/lib/format/format-price";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import type { ListingDetail } from "@/types/marketplace";

function firstName(name: string): string {
  return name.split(" ")[0] ?? name;
}

export function useListingBuyBox(listing: ListingDetail) {
  const contact = useContactSeller(listing.id);
  const setSaved = useSetSaved();
  const isMine = useSession()?.user.id === listing.seller.id;
  const sellerFirstName = firstName(listing.seller.name);
  const [message, setMessage] = useState(`Hi ${sellerFirstName}, is it still available?`);
  const [copied, setCopied] = useState(false);
  const text = message.trim();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (text) contact.mutate(text);
  }

  async function share() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), SHARE_CONFIRM_MS);
  }

  return {
    title: listing.title,
    price: formatPrice(listing.price),
    place: `${listing.area}, ${listing.city} · ${listing.delivery}`,
    followsSeller: listing.followsSeller,
    listedAgo: `Listed ${formatTimeAgo(listing.createdAt)} ago`,
    /** Your own listing has no message form. */
    showForm: !isMine && !contact.isSuccess,
    messageLabel: `Message ${sellerFirstName}`,
    message,
    quickQuestions: QUICK_QUESTIONS.map((question) => ({
      question,
      onUse: () => setMessage(`Hi ${sellerFirstName}, ${question.charAt(0).toLowerCase()}${question.slice(1)}`),
    })),
    sent: contact.isSuccess,
    sentTitle: `Message sent to ${sellerFirstName}`,
    conversationHref: contact.isSuccess ? messageHref(listing.seller.id) : null,
    sendDisabled: text === "" || contact.isPending,
    sendLabel: contact.isPending ? "Sending…" : "Send message",
    saved: listing.saved,
    saveLabel: listing.saved ? "Saved" : "Save",
    shareLabel: copied ? "Link copied" : "Share",
    safetyTip: SAFETY_TIP,
    onMessageChange: (event: ChangeEvent<HTMLTextAreaElement>) => setMessage(event.target.value),
    onSubmit: submit,
    onToggleSaved: () => setSaved.mutate({ listingId: listing.id, saved: !listing.saved }),
    onShare: share,
  };
}
