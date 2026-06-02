import { Controller } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { SymbolsService } from "./symbols.service";

@ApiTags("symbols")
@ApiCookieAuth("access_token")
@Controller("symbols")
export class SymbolsController {
  constructor(private readonly symbols: SymbolsService) {}

  // TODO (commit 7): admin-only CRUD (@Roles(Role.Admin)) +
  //   POST /symbols/all  -> paginated list (total, page, count, lastPage)
}
