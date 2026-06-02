import { Controller } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { Roles } from "../../common/decorators/roles.decorator";
import { Role } from "../../common/enums/role.enum";
import { AdminService } from "./admin.service";

@ApiTags("admin")
@ApiCookieAuth("access_token")
@Roles(Role.Admin) // RolesGuard is global -> whole controller is admin-only
@Controller("admin")
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  // TODO (commit 8):  POST   /admin/create        (create client)
  // TODO (commit 11): PUT    /admin/disable-socket (drop client's socket)
  // TODO (commit 8):  DELETE /admin/remove/:id     (delete client)
}
