import { ApiProperty } from "@nestjs/swagger";
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

export class UpdateSymbolDto {
  @ApiProperty({ required: false, example: "Bitcoin" })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiProperty({
    required: false,
    example: "BTCUSDT",
    description: "Binance stream symbol",
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  providerSymbol?: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  public?: boolean;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;
}
