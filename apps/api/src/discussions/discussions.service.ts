import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import type {
  CommunityDto,
  CreateDiscussionInput,
  DiscussionDto,
  DiscussionTopic,
  FeedItem,
  Page,
} from "@some/contracts";
import { PRISMA_UNIQUE_VIOLATION } from "../auth/auth.constants.js";
import { toPage } from "../common/page.js";
import { NotificationsService } from "../notifications/notifications.service.js";
import { PostsService } from "../posts/posts.service.js";
import { communitySlug } from "./community-slug.js";
import { toCommunity, toDiscussion } from "./discussion-row.js";
import { type DiscussionQuery, DiscussionsRepository } from "./discussions.repository.js";

@Injectable()
export class DiscussionsService {
  constructor(
    private readonly discussions: DiscussionsRepository,
    private readonly posts: PostsService,
    private readonly notifications: NotificationsService,
  ) {}

  async list(me: string, query: DiscussionQuery): Promise<Page<DiscussionDto>> {
    const rows = await this.discussions.page(me, query);
    return toPage(rows, query.limit, toDiscussion);
  }

  async start(me: string, discussion: CreateDiscussionInput): Promise<FeedItem> {
    if (!(await this.discussions.communityExists(discussion.communityId))) throw new NotFoundException();
    const id = await this.discussions.create(me, discussion);
    setImmediate(() => void this.notifications.onMentions(me, id, discussion.body));
    return this.posts.get(id, me);
  }

  async communities(me: string, onlyMine: boolean): Promise<CommunityDto[]> {
    return (await this.discussions.communities(me, { onlyMine })).map(toCommunity);
  }

  /** The name decides the slug, so two communities can't share a name. */
  async createCommunity(
    me: string,
    community: { name: string; topic: DiscussionTopic; description: string },
  ): Promise<CommunityDto> {
    const slug = communitySlug(community.name);
    if (!slug) throw new BadRequestException("name_needs_letters");
    try {
      const id = await this.discussions.createCommunity(me, { ...community, slug });
      const row = await this.discussions.community(me, id);
      if (!row) throw new NotFoundException();
      return toCommunity(row);
    } catch (e) {
      if ((e as { code?: string }).code === PRISMA_UNIQUE_VIOLATION) throw new ConflictException("name_taken");
      throw e;
    }
  }

  async setMembership(me: string, communityId: string, member: boolean): Promise<void> {
    if (!(await this.discussions.communityExists(communityId))) throw new NotFoundException();
    await this.discussions.setMembership(me, communityId, member);
  }

  markAllRead(me: string): Promise<void> {
    return this.discussions.markAllRead(me);
  }
}
