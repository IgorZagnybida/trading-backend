import { ApiProperty } from "@nestjs/swagger";
import { SymbolResponseDto } from "./symbol-response.dto";

export class PaginatedSymbolsResponseDto {
  @ApiProperty({ type: [SymbolResponseDto] })
  data: SymbolResponseDto[];

  @ApiProperty({ example: 42 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  count: number;

  @ApiProperty({ example: 5 })
  lastPage: number;
}
