import { BadRequestException } from "@nestjs/common";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, Max, Min } from "class-validator";

export class PaginationDto {
  @ApiPropertyOptional({ default: 1, minimum: 1, type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({
    default: 10,
    minimum: 1,
    maximum: 100,
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  count: number = 10;
}

export class PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  count: number;
  lastPage: number;
}

export function normalizePagination(
  dto: PaginationDto = new PaginationDto(),
): Required<PaginationDto> {
  const page = dto.page ?? 1;
  const count = dto.count ?? 10;

  if (!Number.isInteger(page) || page < 1) {
    throw new BadRequestException("page must be an integer greater than 0");
  }
  if (!Number.isInteger(count) || count < 1 || count > 100) {
    throw new BadRequestException("count must be an integer between 1 and 100");
  }

  return { page, count };
}
