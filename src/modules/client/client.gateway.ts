import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Logger } from "@nestjs/common";
import { Server, Socket } from "socket.io";

@WebSocketGateway({ cors: { origin: true, credentials: true } })
export class ClientGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(ClientGateway.name);

  handleConnection(client: Socket) {
    // TODO (commit 10): authenticate via WsJwtGuard / access_token cookie,
    //   reject if socketEnabled === false, then client.join(`user:${userId}`)
    this.logger.log(`Socket connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Socket disconnected: ${client.id}`);
  }

  // TODO (commit 10): @SubscribeMessage('subscribe')   -> client.join(`symbol:${name}`)
  // TODO (commit 10): @SubscribeMessage('unsubscribe') -> client.leave(`symbol:${name}`)

  // TODO (commit 11): disconnectUser(userId)
  //   -> this.server.in(`user:${userId}`).disconnectSockets(true)

  // TODO (commit 12): @OnEvent(TICK_EVENT) emitPrice(tick)
  //   -> this.server.to(`symbol:${tick.name}`).emit('price', tick)
}
