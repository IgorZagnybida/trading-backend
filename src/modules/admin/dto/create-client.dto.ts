import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, MinLength } from "class-validator";

export class CreateClientDto {
  @ApiProperty({ example: "client@example.com" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "Client12345!", minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;
}
