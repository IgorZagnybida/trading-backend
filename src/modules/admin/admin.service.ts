import { Injectable } from "@nestjs/common";
import { UsersService } from "../users/users.service";

@Injectable()
export class AdminService {
  constructor(private readonly users: UsersService) {}

  // TODO (commit 8):  createClient(dto) / removeClient(id)
  // TODO (commit 11): disableSocket(id) ->
  //    users.setSocketEnabled(id, false) + force-disconnect live sockets
  //    (via ClientGateway.disconnectUser(id) or an event)
}
