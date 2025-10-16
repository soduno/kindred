import { Injectable } from "@nestjs/common";
import type { UserSettings } from "@some/contracts";
import { PrismaService } from "../infra/prisma.service.js";
import type { SettingsPatch } from "./settings.types.js";

/** Preferences are spread over users, user_settings and user_feed_settings; a missing row means the defaults. */
@Injectable()
export class SettingsRepository {
  constructor(private readonly db: PrismaService) {}

  async find(userId: string): Promise<UserSettings> {
    const user = await this.db.user.findUniqueOrThrow({
      where: { id: userId },
      select: { isPrivate: true, settings: true, feedSettings: true },
    });
    const settings = user.settings;
    const feed = user.feedSettings;
    return {
      privateAccount: user.isPrivate,
      showOnline: settings?.showOnline ?? true,
      findableByEmail: settings?.findableByEmail ?? true,
      dmAudience: settings?.dmAudience ?? "everyone",
      notifications: {
        reactions: settings?.notifyReactions ?? true,
        replies: settings?.notifyReplies ?? true,
        follows: settings?.notifyFollows ?? true,
        messages: settings?.notifyMessages ?? true,
        emailDigest: settings?.emailDigest ?? false,
      },
      feed: {
        showReplies: !(feed?.hideReplies ?? false),
        showReposts: !(feed?.hideReposts ?? false),
        showSensitive: settings?.showSensitive ?? false,
      },
      mutedWords: feed?.mutedWords ?? [],
      blockedCount: 0,
    };
  }

  async update(userId: string, patch: SettingsPatch): Promise<void> {
    const settings = {
      showOnline: patch.showOnline,
      findableByEmail: patch.findableByEmail,
      dmAudience: patch.dmAudience,
      notifyReactions: patch.notifications?.reactions,
      notifyReplies: patch.notifications?.replies,
      notifyFollows: patch.notifications?.follows,
      notifyMessages: patch.notifications?.messages,
      emailDigest: patch.notifications?.emailDigest,
      showSensitive: patch.feed?.showSensitive,
    };
    const feed = {
      hideReplies: patch.feed && !patch.feed.showReplies,
      hideReposts: patch.feed && !patch.feed.showReposts,
      mutedWords: patch.mutedWords && [...new Set(patch.mutedWords.map((word) => word.toLowerCase()))],
    };

    await this.db.$transaction([
      this.db.user.update({ where: { id: userId }, data: { isPrivate: patch.privateAccount } }),
      this.db.userSettings.upsert({ where: { userId }, create: { userId, ...settings }, update: settings }),
      this.db.userFeedSettings.upsert({ where: { userId }, create: { userId, ...feed }, update: feed }),
    ]);
  }
}
