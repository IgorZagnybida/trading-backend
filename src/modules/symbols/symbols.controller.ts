import {
  Body,
  Controller,
  Delete,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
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
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { Roles } from "../../common/decorators/roles.decorator";
import { Role } from "../../common/enums/role.enum";
import { ParseObjectIdPipe } from "../../common/pipes/parse-object-id.pipe";
import { CreateSymbolDto } from "./dto/create-symbol.dto";
import { PaginatedSymbolsResponseDto } from "./dto/paginated-symbols-response.dto";
import { SymbolResponseDto } from "./dto/symbol-response.dto";
import { UpdateSymbolDto } from "./dto/update-symbol.dto";
import { SymbolsService } from "./symbols.service";

@ApiTags("symbols")
@ApiCookieAuth("access_token")
@Roles(Role.Admin)
@Controller("symbols")
export class SymbolsController {
  constructor(private readonly symbols: SymbolsService) {}

  @Get()
  @ApiOperation({ summary: "Get paginated symbols list" })
  @ApiQuery({ name: "page", required: false, type: Number, example: 1 })
  @ApiQuery({ name: "count", required: false, type: Number, example: 10 })
  @ApiOkResponse({ type: PaginatedSymbolsResponseDto })
  all(
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("count", new DefaultValuePipe(10), ParseIntPipe) count: number,
  ) {
    return this.symbols.paginate({ page, count });
  }

  @Post()
  @ApiOperation({ summary: "Create a symbol" })
  @ApiCreatedResponse({ type: SymbolResponseDto })
  create(@Body() dto: CreateSymbolDto) {
    return this.symbols.create(dto);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a symbol by id" })
  @ApiParam({
    name: "id",
    type: String,
    example: "6a206e82a7a6bede6a37c18c",
    description: "Symbol Mongo ObjectId",
  })
  @ApiOkResponse({ type: SymbolResponseDto })
  findOne(@Param("id", ParseObjectIdPipe) id: string) {
    return this.symbols.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update a symbol" })
  @ApiParam({
    name: "id",
    type: String,
    example: "6a206e82a7a6bede6a37c18c",
    description: "Symbol Mongo ObjectId",
  })
  @ApiOkResponse({ type: SymbolResponseDto })
  update(
    @Param("id", ParseObjectIdPipe) id: string,
    @Body() dto: UpdateSymbolDto,
  ) {
    return this.symbols.update(id, dto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete a symbol" })
  @ApiParam({
    name: "id",
    type: String,
    example: "6a206e82a7a6bede6a37c18c",
    description: "Symbol Mongo ObjectId",
  })
  @ApiOkResponse({ schema: { example: { success: true } } })
  remove(@Param("id", ParseObjectIdPipe) id: string) {
    return this.symbols.remove(id);
  }
}
