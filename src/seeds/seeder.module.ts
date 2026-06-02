import { Module } from "@nestjs/common";
import { UsersModule } from "../modules/users/users.module";
import { SeederService } from "./seeder.service";

@Module({
  imports: [UsersModule],
  providers: [SeederService],
  exports: [SeederService],
})
export class SeederModule {}
