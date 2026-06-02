import { Body, Controller, Delete, Param, Post, Put } from "@nestjs/common";
import {
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { Types } from "mongoose";
import { Roles } from "../../common/decorators/roles.decorator";
import { Role } from "../../common/enums/role.enum";
import { ParseObjectIdPipe } from "../../common/pipes/parse-object-id.pipe";
import { AdminService } from "./admin.service";
import { AdminClientResponseDto } from "./dto/admin-client-response.dto";
import { CreateClientDto } from "./dto/create-client.dto";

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

  @Put("disable-socket/:id")
  @ApiOperation({
    summary: "Disable a client's socket access and drop live sockets",
  })
  @ApiParam({ name: "id", description: "Client Mongo ObjectId" })
  @ApiOkResponse({ schema: { example: { success: true } } })
  disableSocket(@Param("id", ParseObjectIdPipe) id: Types.ObjectId) {
    return this.admin.disableSocket(id.toString());
  }

  @Delete("remove/:id")
  @ApiOperation({ summary: "Remove a client user" })
  @ApiParam({ name: "id", description: "Client Mongo ObjectId" })
  @ApiOkResponse({ schema: { example: { success: true } } })
  remove(@Param("id", ParseObjectIdPipe) id: Types.ObjectId) {
    return this.admin.removeClient(id.toString());
  }
}
