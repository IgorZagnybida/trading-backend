import { ApiProperty } from "@nestjs/swagger";

export class HealthResponseDto {
  @ApiProperty({ enum: ["ok", "error"], example: "ok" })
  status: "ok" | "error";

  @ApiProperty({ example: "2026-06-03T10:00:00.000Z" })
  timestamp: string;

  @ApiProperty({ enum: ["up", "down"], example: "up" })
  mongo: "up" | "down";
}
