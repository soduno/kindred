import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { messageHref } from "@/constants/messages/messages.constants";
import { useApi } from "@/hooks/api/use-api";
import { openConversation } from "@/lib/api/messages/messages.api";
import { messagesKeys } from "@/lib/api/messages/messages.keys";
import type { Person } from "@/types/people";

/** Opens Messages on the conversation with a person, starting one if needed. */
export function useOpenConversation() {
  const client = useApi();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (person: Person) => openConversation(client, person.id),
    onSuccess: async (_conversation, person) => {
      await queryClient.invalidateQueries({ queryKey: messagesKeys.inbox() });
      router.push(messageHref(person.id));
    },
  });
}
