import { Module } from "@nestjs/common";
import { MessagesModule } from "../messages/messages.module.js";
import { MarketplaceController } from "./marketplace.controller.js";
import { MarketplaceRepository } from "./marketplace.repository.js";
import { MarketplaceService } from "./marketplace.service.js";

@Module({
  imports: [MessagesModule],
  controllers: [MarketplaceController],
  providers: [MarketplaceService, MarketplaceRepository],
})
export class MarketplaceModule {}
