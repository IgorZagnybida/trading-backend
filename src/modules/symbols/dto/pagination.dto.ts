import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsOptional, Max, Min } from "class-validator";

export class PaginationDto {
  @ApiProperty({ default: 1, minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  page = 1;

  @ApiProperty({ default: 10, minimum: 1, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  count = 10;
}

// Response shape required by the task: { total, page, count, lastPage }
export class PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  count: number;
  lastPage: number;
}
