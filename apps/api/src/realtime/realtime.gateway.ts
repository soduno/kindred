import type { IncomingMessage } from "node:http";
import { Logger } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { type OnGatewayConnection, WebSocketGateway } from "@nestjs/websockets";
import { WS_CLOSE } from "@some/contracts";
import type { WebSocket } from "ws";
import { MessagesService } from "../messages/messages.service.js";
import { ClientConnection } from "./client-connection.js";
import { EventBus } from "./event-bus.service.js";
import { PresenceService } from "./presence.service.js";
import { REALTIME_PATH } from "./realtime.constants.js";

/**
 * Raw WebSockets (no Socket.IO framing). Auth happens on connect with the
 * access token in `?token=`, because browsers can't set headers on a WebSocket.
 */
@WebSocketGateway({ path: REALTIME_PATH })
export class RealtimeGateway implements OnGatewayConnection {
  private readonly log = new Logger(RealtimeGateway.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly bus: EventBus,
    private readonly messages: MessagesService,
    private readonly presence: PresenceService,
  ) {}

  async handleConnection(socket: WebSocket, req: IncomingMessage): Promise<void> {
    const userId = this.authenticate(req);
    if (!userId) return socket.close(WS_CLOSE.unauthorized, "unauthorized");
    const socketId = await this.presence.connect(userId);
    await new ClientConnection(socket, userId, this.bus, this.log, {
      onTyping: (conversationId) => this.messages.typing(userId, conversationId),
      onAlive: () => this.presence.touch(userId, socketId),
      onClose: () => this.presence.disconnect(userId, socketId),
    }).start();
  }

  private authenticate(req: IncomingMessage): string | null {
    try {
      const token = new URL(req.url ?? "", "http://localhost").searchParams.get("token") ?? "";
      return this.jwt.verify<{ sub: string }>(token).sub;
    } catch {
      return null;
    }
  }
}
