import { Global, Module } from "@nestjs/common";
import { EventBus } from "./event-bus.service.js";
import { PresenceRepository } from "./presence.repository.js";
import { PresenceService } from "./presence.service.js";
import { RealtimeGateway } from "./realtime.gateway.js";

@Global()
@Module({
  providers: [EventBus, PresenceService, PresenceRepository, RealtimeGateway],
  exports: [EventBus, PresenceService],
})
export class RealtimeModule {}
