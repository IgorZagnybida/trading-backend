import { Injectable } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import { Connection } from "mongoose";
import { HealthResponseDto } from "./dto/health-response.dto";

@Injectable()
export class HealthService {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  async check(): Promise<HealthResponseDto> {
    const timestamp = new Date().toISOString();

    try {
      if (this.connection.readyState !== 1 || !this.connection.db) {
        throw new Error("Mongo connection is not ready");
      }

      await this.connection.db.admin().ping();

      return {
        status: "ok",
        timestamp,
        mongo: "up",
      };
    } catch {
      return {
        status: "error",
        timestamp,
        mongo: "down",
      };
    }
  }
}
