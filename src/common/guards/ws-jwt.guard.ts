import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";

/**
 * TODO (commit 10): authenticate the Socket.IO handshake.
 *  - read access_token from client.handshake.headers.cookie
 *  - verify the JWT (JwtService) and attach the user to socket.data
 *  - reject the connection if the user is missing or socketEnabled === false
 */
@Injectable()
export class WsJwtGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    return true;
  }
}
