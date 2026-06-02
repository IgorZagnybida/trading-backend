import { Controller, Get } from "@nestjs/common";
import { ApiCookieAuth, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { Role } from "../../common/enums/role.enum";
import { ClientSymbolResponseDto } from "../symbols/dto/client-symbol-response.dto";
import { ClientService } from "./client.service";
import { ClientMeResponseDto } from "./dto/client-me-response.dto";

@ApiTags("client")
@ApiCookieAuth("access_token")
@Roles(Role.Client)
@Controller("client")
export class ClientController {
  constructor(private readonly client: ClientService) {}

  @Get("me")
  @ApiOkResponse({ type: ClientMeResponseDto })
  getMe(@CurrentUser("id") userId: string): Promise<ClientMeResponseDto> {
    return this.client.getMe(userId);
  }

  @Get("symbols")
  @ApiOkResponse({ type: [ClientSymbolResponseDto] })
  getSymbols(): Promise<ClientSymbolResponseDto[]> {
    return this.client.getAvailableSymbols();
  }
}
