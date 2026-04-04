import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import type { MessageView } from "@/lib/messages/to-message-view";
import type { MessageReactionKind } from "@/types/messages";
import "@/scss/components/messages/message-bubble.scss";

interface MessageBubbleProps {
  message: MessageView;
  onReact: (kind: MessageReactionKind) => void;
}

export function MessageBubble({ message, onReact }: MessageBubbleProps) {
  return (
    <div className="message_bubble" data-from={message.from}>
      <p className="message_bubble_text">{message.text}</p>
      <span className="message_bubble_time">{message.time}</span>
      {message.givenReactions.length > 0 && (
        <ul className="message_bubble_reactions" aria-label="Reactions">
          {message.givenReactions.map((reaction) => (
            <li key={reaction.kind} className="message_bubble_reaction" data-mine={reaction.mine}>
              <Icon name={reaction.icon} size="xs" />
              {reaction.countLabel}
            </li>
          ))}
        </ul>
      )}
      {!message.pending && (
        <div className="message_bubble_actions">
          {message.reactionCounts.map((reaction) => (
            <IconButton
              key={reaction.kind}
              icon={reaction.icon}
              size="sm"
              aria-label={reaction.label}
              aria-pressed={reaction.mine}
              onClick={() => onReact(reaction.kind)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
