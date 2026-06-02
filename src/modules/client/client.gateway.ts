import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { OnEvent } from "@nestjs/event-emitter";
import { JwtService } from "@nestjs/jwt";
import { Server, Socket } from "socket.io";
import { Role } from "../../common/enums/role.enum";
import {
  USER_DISCONNECT_EVENT,
  UserDisconnectEvent,
} from "../../events/user.event";
import type { JwtPayload } from "../auth/strategies/jwt-access.strategy";
import { UsersService } from "../users/users.service";

@WebSocketGateway({ cors: { origin: true, credentials: true } })
export class ClientGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(ClientGateway.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly users: UsersService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      const token = this.extractAccessToken(client);
      if (!token) {
        throw new Error("Missing access token");
      }

      const payload = await this.jwt.verifyAsync<JwtPayload>(token, {
        secret: this.config.getOrThrow<string>("jwt.accessSecret"),
      });
      const user = await this.users.findById(payload.sub);
      if (!user || user.role !== Role.Client || !user.socketEnabled) {
        throw new Error("Socket access denied");
      }

      const userId = String(user._id);
      client.data.userId = userId;
      client.join(`user:${userId}`);
      this.logger.log(`Socket connected: ${client.id} (user ${userId})`);
    } catch (err) {
      this.logger.warn(
        `Rejected socket ${client.id}: ${(err as Error).message}`,
      );
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Socket disconnected: ${client.id}`);
  }

  // TODO (commit 10): @SubscribeMessage('subscribe')   -> client.join(`symbol:${name}`)
  // TODO (commit 10): @SubscribeMessage('unsubscribe') -> client.leave(`symbol:${name}`)

  @OnEvent(USER_DISCONNECT_EVENT)
  handleUserDisconnect(payload: UserDisconnectEvent): void {
    this.disconnectUser(payload.userId);
  }

  disconnectUser(userId: string): void {
    this.server.in(`user:${userId}`).disconnectSockets(true);
    this.logger.log(`Force-disconnected sockets for user ${userId}`);
  }

  // TODO (commit 12): @OnEvent(TICK_EVENT) emitPrice(tick)
  //   -> this.server.to(`symbol:${tick.name}`).emit('price', tick)

  private extractAccessToken(client: Socket): string | null {
    const cookieHeader = client.handshake.headers.cookie;
    if (!cookieHeader) {
      return null;
    }

    for (const part of cookieHeader.split(";")) {
      const separator = part.indexOf("=");
      if (separator === -1) {
        continue;
      }
      const name = part.slice(0, separator).trim();
      const value = part.slice(separator + 1).trim();
      if (name === "access_token") {
        return this.decodeCookieValue(value);
      }
    }

    return null;
  }

  private decodeCookieValue(value: string): string {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
}
