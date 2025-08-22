import { type DynamicModule, Module } from "@nestjs/common";
import { APP_PIPE } from "@nestjs/core";
import { ZodValidationPipe } from "nestjs-zod";
import { AccountModule } from "./account/account.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { BadgesModule } from "./badges/badges.module.js";
import { CloseFriendsModule } from "./close-friends/close-friends.module.js";
import type { AppConfig } from "./config/app.config.js";
import { ConfigModule } from "./config/config.module.js";
import { DiscussionsModule } from "./discussions/discussions.module.js";
import { FeedModule } from "./feed/feed.module.js";
import { FollowsModule } from "./follows/follows.module.js";
import { HealthModule } from "./health/health.module.js";
import { InfraModule } from "./infra/infra.module.js";
import { MailModule } from "./mail/mail.module.js";
import { MarketplaceModule } from "./marketplace/marketplace.module.js";
import { MediaModule } from "./media/media.module.js";
import { MessagesModule } from "./messages/messages.module.js";
import { NotificationsModule } from "./notifications/notifications.module.js";
import { PostsModule } from "./posts/posts.module.js";
import { ProfilesModule } from "./profiles/profiles.module.js";
import { ReactionsModule } from "./reactions/reactions.module.js";
import { RealtimeModule } from "./realtime/realtime.module.js";
import { SettingsModule } from "./settings/settings.module.js";
import { StoriesModule } from "./stories/stories.module.js";
import { WallModule } from "./wall/wall.module.js";

@Module({
  imports: [
    InfraModule,
    MailModule,
    AuthModule,
    AccountModule,
    PostsModule,
    FeedModule,
    ReactionsModule,
    FollowsModule,
    WallModule,
    MessagesModule,
    BadgesModule,
    StoriesModule,
    MediaModule,
    MarketplaceModule,
    DiscussionsModule,
    NotificationsModule,
    SettingsModule,
    CloseFriendsModule,
    ProfilesModule,
    RealtimeModule,
    HealthModule,
  ],
  providers: [{ provide: APP_PIPE, useClass: ZodValidationPipe }],
})
export class AppModule {
  static forRoot(config?: AppConfig): DynamicModule {
    return { module: AppModule, imports: [ConfigModule.forRoot(config)] };
  }
}
