import { ApiProperty } from "@nestjs/swagger";
import { AdminClientResponseDto } from "./admin-client-response.dto";

export class PaginatedClientsResponseDto {
  @ApiProperty({ type: [AdminClientResponseDto] })
  data: AdminClientResponseDto[];

  @ApiProperty({ example: 42 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  count: number;

  @ApiProperty({ example: 5 })
  lastPage: number;
}
