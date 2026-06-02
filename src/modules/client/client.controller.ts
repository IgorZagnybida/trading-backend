import { Controller } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { Roles } from "../../common/decorators/roles.decorator";
import { Role } from "../../common/enums/role.enum";
import { ClientService } from "./client.service";

@ApiTags("client")
@ApiCookieAuth("access_token")
@Roles(Role.Client)
@Controller("client")
export class ClientController {
  constructor(private readonly client: ClientService) {}

  // TODO (commit 9): GET /client/me
  // TODO (commit 9): GET /client/symbols  (available/public symbols)
}
