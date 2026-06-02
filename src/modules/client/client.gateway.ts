import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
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
import { TICK_EVENT, TickEvent } from "../../events/tick.event";
import type { JwtPayload } from "../auth/strategies/jwt-access.strategy";
import { ClientService } from "./client.service";
import { UsersService } from "../users/users.service";

interface SymbolSubscriptionPayload {
  name?: unknown;
}

interface SubscriptionResponse {
  success: boolean;
  name?: string;
  error?: string;
}

@WebSocketGateway({ cors: { origin: true, credentials: true } })
export class ClientGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(ClientGateway.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly users: UsersService,
    private readonly clientService: ClientService,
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

  @SubscribeMessage("subscribe")
  async subscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: SymbolSubscriptionPayload,
  ): Promise<SubscriptionResponse> {
    return this.handleSymbolSubscription(client, payload, "join");
  }

  @SubscribeMessage("unsubscribe")
  async unsubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: SymbolSubscriptionPayload,
  ): Promise<SubscriptionResponse> {
    return this.handleSymbolSubscription(client, payload, "leave");
  }

  @OnEvent(USER_DISCONNECT_EVENT)
  handleUserDisconnect(payload: UserDisconnectEvent): void {
    this.disconnectUser(payload.userId);
  }

  disconnectUser(userId: string): void {
    this.server.in(`user:${userId}`).disconnectSockets(true);
    this.logger.log(`Force-disconnected sockets for user ${userId}`);
  }

  @OnEvent(TICK_EVENT)
  emitPrice(tick: TickEvent): void {
    this.server.to(this.symbolRoom(tick.name)).emit("price", {
      name: tick.name,
      price: tick.price,
      timestamp: tick.timestamp,
    });
  }

  private async handleSymbolSubscription(
    client: Socket,
    payload: SymbolSubscriptionPayload,
    action: "join" | "leave",
  ): Promise<SubscriptionResponse> {
    try {
      await this.ensureSocketUserCanSubscribe(client);

      const requestedName = this.extractSymbolName(payload);
      if (!requestedName) {
        return { success: false, error: "Symbol name is required" };
      }

      const symbol =
        await this.clientService.findAvailableSymbolByName(requestedName);
      if (!symbol) {
        return { success: false, error: "Symbol is not available" };
      }

      const room = this.symbolRoom(symbol.name);
      if (action === "join") {
        await client.join(room);
      } else {
        await client.leave(room);
      }

      return { success: true, name: symbol.name };
    } catch (err) {
      return {
        success: false,
        error: (err as Error).message || "Socket request failed",
      };
    }
  }

  private async ensureSocketUserCanSubscribe(client: Socket): Promise<void> {
    const userId = client.data.userId;
    if (typeof userId !== "string") {
      throw new Error("Socket is not authenticated");
    }

    const user = await this.users.findClientByIdOrThrow(userId);
    if (!user.socketEnabled) {
      throw new Error("Socket access denied");
    }
  }

  private extractSymbolName(payload: SymbolSubscriptionPayload): string | null {
    if (!payload || typeof payload.name !== "string") {
      return null;
    }

    const name = payload.name.trim();
    return name.length > 0 ? name : null;
  }

  private symbolRoom(name: string): string {
    return `symbol:${name}`;
  }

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
