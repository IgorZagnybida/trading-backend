import { ApiProperty } from "@nestjs/swagger";

export class ClientSymbolResponseDto {
  @ApiProperty({ example: "665f2a0a5f3b9b65ac336222" })
  id: string;

  @ApiProperty({ example: "Bitcoin" })
  name: string;

  @ApiProperty({ example: 68000 })
  price: number;
}
