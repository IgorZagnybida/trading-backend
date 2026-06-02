import { ApiProperty } from "@nestjs/swagger";
import { Role } from "../../../common/enums/role.enum";

export class AdminClientResponseDto {
  @ApiProperty({ example: "665f2a0a5f3b9b65ac336111" })
  id: string;

  @ApiProperty({ example: "client@example.com" })
  email: string;

  @ApiProperty({ enum: Role, example: Role.Client })
  role: Role;

  @ApiProperty({ example: true })
  socketEnabled: boolean;
}
