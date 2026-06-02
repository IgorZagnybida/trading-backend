import { ApiProperty } from "@nestjs/swagger";
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

export class CreateSymbolDto {
  @ApiProperty({ example: "Bitcoin" })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: "BTCUSDT", description: "Binance stream symbol" })
  @IsString()
  @IsNotEmpty()
  providerSymbol: string;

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
