import { MESSAGE_THREADS, type SeedMessageLine } from "./data/messages.js";
import { hoursAgo } from "./seed-clock.js";
import type { SeedContext } from "./seed-context.js";

const CONVERSATIONS_PER_REAL_USER = 5;
const CONVERSATIONS_PER_PERSON = 2;
/** The first few conversations end with messages the real user hasn't read yet. */
const UNREAD_CONVERSATIONS = 2;
const MINUTES_BETWEEN_MESSAGES = 6;
const MESSAGE_REACTION_CHANCE = 0.6;
const DISLIKE_CHANCE = 0.2;

interface MessageRow {
  id: string;
  createdAt: Date;
  conversationId: string;
  senderId: string;
  body: string;
}

/** A couple of conversations between the people themselves, so every inbox has something in it. */
export async function seedConversationsBetweenPeople({ db, random, people }: SeedContext): Promise<void> {
  const started = new Set<string>();
  for (const [index, person] of people.entries()) {
    for (const partner of random.sample(
      people.filter((other) => other !== person),
      CONVERSATIONS_PER_PERSON,
    )) {
      const pair = [person, partner].sort().join(":");
      if (started.has(pair)) continue;
      started.add(pair);
      const lines = random.pick(MESSAGE_THREADS);
      await createConversation(db, person, partner, lines, index * 2 + random.between(0.5, 30), false);
    }
  }
}

/** 1:1 conversations between each real user and some sample people, some with unread messages. */
export async function seedMessages({ db, random, people, realUsers }: SeedContext): Promise<void> {
  for (const realUser of realUsers) {
    const partners = random.sample(people, CONVERSATIONS_PER_REAL_USER);
    const threads = random.sample(MESSAGE_THREADS, CONVERSATIONS_PER_REAL_USER);

    for (const [index, partner] of partners.entries()) {
      const lines = threads[index % threads.length] ?? [];
      const endsHoursAgo = index * random.between(3, 20) + random.between(0.1, 2);
      const messages = await createConversation(
        db,
        realUser,
        partner,
        lines,
        endsHoursAgo,
        index < UNREAD_CONVERSATIONS,
      );
      // Now and then the sample person loves (or, rarely, dislikes) something the real user wrote.
      const fromRealUser = messages.filter((message) => message.senderId === realUser);
      if (fromRealUser.length > 0 && random.chance(MESSAGE_REACTION_CHANCE)) {
        await db.messageReaction.create({
          data: {
            messageId: random.pick(fromRealUser).id,
            userId: partner,
            kind: random.chance(DISLIKE_CHANCE) ? "dislike" : "love",
          },
        });
      }
    }
  }
}

async function createConversation(
  db: SeedContext["db"],
  realUser: string,
  partner: string,
  lines: SeedMessageLine[],
  endsHoursAgo: number,
  leaveUnread: boolean,
): Promise<MessageRow[]> {
  // The pair is stored ordered (user_a_id < user_b_id); lowercase UUID strings sort like the uuid type.
  const [userAId, userBId] = realUser < partner ? [realUser, partner] : [partner, realUser];
  const conversation = hoursAgo(endsHoursAgo + lines.length);

  const messages: MessageRow[] = lines.map((line, index) => {
    const minutesBeforeEnd = (lines.length - 1 - index) * MINUTES_BETWEEN_MESSAGES;
    return {
      ...hoursAgo(endsHoursAgo + minutesBeforeEnd / 60),
      conversationId: conversation.id,
      senderId: line.from === "me" ? realUser : partner,
      body: line.body,
    };
  });
  const last = messages.at(-1);
  if (!last) return [];

  await db.conversation.create({
    data: { ...conversation, userAId, userBId, lastMessageId: last.id, lastMessageAt: last.createdAt },
  });
  await db.message.createMany({ data: messages });
  await db.conversationMember.createMany({
    data: [
      { conversationId: conversation.id, userId: partner, lastReadMessageId: last.id },
      {
        conversationId: conversation.id,
        userId: realUser,
        lastReadMessageId: lastReadBy(realUser, messages, leaveUnread),
      },
    ],
  });
  return messages;
}

/** Read up to their own last message when the partner's latest ones should stay unread. */
function lastReadBy(userId: string, messages: MessageRow[], leaveUnread: boolean): string | null {
  if (!leaveUnread) return messages.at(-1)?.id ?? null;
  const ownMessages = messages.filter((message) => message.senderId === userId);
  return ownMessages.at(-1)?.id ?? null;
}
