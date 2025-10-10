import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import type { MyStoryDto, PublicUser, ReactionKind, StoryDto, StoryGroupDto } from "@some/contracts";
import { MediaService } from "../media/media.service.js";
import { MessagesService } from "../messages/messages.service.js";
import type { CreateStoryDto } from "./dto/stories.dto.js";
import { REACTION_EMOJI } from "./stories.constants.js";
import { StoriesRepository } from "./stories.repository.js";
import { authorOf, type StoryRow, toMyStory, toStory } from "./story-row.js";

@Injectable()
export class StoriesService {
  constructor(
    private readonly stories: StoriesRepository,
    private readonly messages: MessagesService,
    private readonly media: MediaService,
  ) {}

  private readonly mediaUrl = (mediaId: string) => this.media.urlFor(mediaId);

  async create(me: string, body: CreateStoryDto): Promise<StoryDto> {
    if (body.mediaId && !(await this.media.isOwnedBy(body.mediaId, me))) {
      throw new BadRequestException("unknown_media");
    }
    const id = await this.stories.create(me, body);
    return toStory(await this.visibleStory(id, me), this.mediaUrl);
  }

  /** Mine first, then people with something I haven't seen, then the rest; newest activity first. */
  async feed(me: string): Promise<StoryGroupDto[]> {
    const groups = new Map<string, StoryGroupDto>();
    for (const row of await this.stories.feed(me)) {
      const group = groups.get(row.author_id) ?? { user: authorOf(row), stories: [], seen: true };
      group.stories.push(toStory(row, this.mediaUrl));
      group.seen &&= row.seen;
      groups.set(row.author_id, group);
    }

    const latest = (group: StoryGroupDto) => group.stories.at(-1)?.createdAt ?? "";
    const rank = (group: StoryGroupDto) => (group.user.id === me ? 0 : group.seen ? 2 : 1);
    return [...groups.values()].sort((a, b) => rank(a) - rank(b) || latest(b).localeCompare(latest(a)));
  }

  async markViewed(me: string, storyId: string): Promise<void> {
    await this.visibleStory(storyId, me);
    await this.stories.markViewed(storyId, me);
  }

  async vote(me: string, storyId: string, yes: boolean): Promise<StoryDto> {
    const story = await this.visibleStory(storyId, me);
    if (!story.has_poll) throw new BadRequestException("no_poll");
    await this.stories.vote(storyId, me, yes);
    return toStory(await this.visibleStory(storyId, me), this.mediaUrl);
  }

  /** The reaction is kept on the story and lands in the author's messages, like a reply. */
  async react(me: string, storyId: string, kind: ReactionKind): Promise<void> {
    const story = await this.visibleStory(storyId, me);
    await this.stories.react(storyId, me, kind);
    if (story.author_id !== me) {
      await this.message(me, story, `Reacted ${REACTION_EMOJI[kind]} to your story ${quote(story)}`);
    }
  }

  async reply(me: string, storyId: string, body: string): Promise<{ conversationId: string }> {
    const story = await this.visibleStory(storyId, me);
    if (story.author_id === me) throw new BadRequestException("cannot_reply_to_own_story");
    return { conversationId: await this.message(me, story, `Replied to your story ${quote(story)}: ${body}`) };
  }

  async mine(me: string): Promise<MyStoryDto[]> {
    return (await this.stories.mine(me)).map((story) => toMyStory(story, this.mediaUrl));
  }

  async viewers(me: string, storyId: string): Promise<PublicUser[]> {
    if (!(await this.stories.isAuthor(storyId, me))) throw new ForbiddenException();
    return this.stories.viewers(storyId, me);
  }

  async delete(me: string, storyId: string): Promise<void> {
    if (!(await this.stories.delete(storyId, me))) throw new NotFoundException();
  }

  private async visibleStory(storyId: string, me: string): Promise<StoryRow> {
    const story = await this.stories.visible(storyId, me);
    if (!story) throw new NotFoundException();
    return story;
  }

  private async message(me: string, story: StoryRow, body: string): Promise<string> {
    const conversation = await this.messages.open(me, story.author_id);
    await this.messages.send(me, conversation.id, body);
    return conversation.id;
  }
}

/** How a story is referred to in a message: its text, or "(photo)" for a photo without a caption. */
function quote(story: StoryRow): string {
  return story.body ? `“${story.body}”` : "(photo)";
}
