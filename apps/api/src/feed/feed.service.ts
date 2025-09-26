import { Injectable } from "@nestjs/common";
import type { FeedItem, FeedSort, FeedTab, Page } from "@some/contracts";
import { toPage } from "../common/page.js";
import { type FeedItemRow, toFeedItem } from "../posts/feed-item.query.js";
import { FeedRepository } from "./feed.repository.js";

const SUGGESTED = "Suggested for you";

interface FeedPageQuery {
  tab: FeedTab;
  sort: FeedSort;
  cursor?: string;
  limit: number;
}

@Injectable()
export class FeedService {
  constructor(private readonly feed: FeedRepository) {}

  async page(viewerId: string, query: FeedPageQuery): Promise<Page<FeedItem>> {
    if (query.tab === "following") {
      const rows = await this.feed.following(viewerId, query.sort, query.cursor, query.limit);
      return toPage(rows, query.limit, (row) => toFeedItem(row));
    }

    const rows = await this.feed.everyone(viewerId, query.cursor, query.limit);
    return toPage(rows, query.limit, (row) => toFeedItem(row, this.reasonFor(row, viewerId)));
  }

  /** For you mixes in people I don't follow yet; say so on those posts. */
  private reasonFor(row: FeedItemRow, viewerId: string): string | null {
    const isMineOrFollowed = row.author_id === viewerId || row.author_followed;
    return isMineOrFollowed ? null : SUGGESTED;
  }
}
