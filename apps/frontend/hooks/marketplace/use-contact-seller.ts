import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { contactSeller } from "@/lib/api/marketplace/marketplace.api";
import { messagesKeys } from "@/lib/api/messages/messages.keys";

export function useContactSeller(listingId: string) {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => contactSeller(client, listingId, text),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: messagesKeys.all }),
  });
}
