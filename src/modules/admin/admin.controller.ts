import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from "@nestjs/common";
import {
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { Roles } from "../../common/decorators/roles.decorator";
import { Role } from "../../common/enums/role.enum";
import { ParseObjectIdPipe } from "../../common/pipes/parse-object-id.pipe";
import { PaginationDto } from "../../common/dto/pagination.dto";
import { AdminService } from "./admin.service";
import { AdminClientResponseDto } from "./dto/admin-client-response.dto";
import { CreateClientDto } from "./dto/create-client.dto";
import { PaginatedClientsResponseDto } from "./dto/paginated-clients-response.dto";

@ApiTags("admin")
@ApiCookieAuth("access_token")
@Roles(Role.Admin)
@Controller("admin")
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Post("create")
  @ApiOperation({ summary: "Create a client user" })
  @ApiCreatedResponse({ type: AdminClientResponseDto })
  create(@Body() dto: CreateClientDto): Promise<AdminClientResponseDto> {
    return this.admin.createClient(dto);
  }

  @Get("clients")
  @ApiOperation({ summary: "Get paginated client users list" })
  @ApiOkResponse({ type: PaginatedClientsResponseDto })
  clients(@Query() dto: PaginationDto) {
    return this.admin.listClients(dto);
  }

  @Put("disable-socket/:id")
  @ApiOperation({
    summary: "Disable a client's socket access and drop live sockets",
  })
  @ApiParam({
    name: "id",
    type: String,
    example: "6a206e82a7a6bede6a37c18c",
    description: "Client Mongo ObjectId",
  })
  @ApiOkResponse({ schema: { example: { success: true } } })
  disableSocket(@Param("id", ParseObjectIdPipe) id: string) {
    return this.admin.disableSocket(id);
  }

  @Put("enable-socket/:id")
  @ApiOperation({ summary: "Enable a client's socket access" })
  @ApiParam({
    name: "id",
    type: String,
    example: "6a206e82a7a6bede6a37c18c",
    description: "Client Mongo ObjectId",
  })
  @ApiOkResponse({ schema: { example: { success: true } } })
  enableSocket(@Param("id", ParseObjectIdPipe) id: string) {
    return this.admin.enableSocket(id);
  }

  @Delete("remove/:id")
  @ApiOperation({ summary: "Remove a client user" })
  @ApiParam({
    name: "id",
    type: String,
    example: "6a206e82a7a6bede6a37c18c",
    description: "Client Mongo ObjectId",
  })
  @ApiOkResponse({ schema: { example: { success: true } } })
  remove(@Param("id", ParseObjectIdPipe) id: string) {
    return this.admin.removeClient(id);
  }
}
