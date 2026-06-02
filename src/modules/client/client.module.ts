import { Module } from "@nestjs/common";
import { UsersModule } from "../users/users.module";
import { SymbolsModule } from "../symbols/symbols.module";
import { ClientController } from "./client.controller";
import { ClientService } from "./client.service";
import { ClientGateway } from "./client.gateway";

@Module({
  imports: [UsersModule, SymbolsModule],
  controllers: [ClientController],
  providers: [ClientService, ClientGateway],
  exports: [ClientGateway],
})
export class ClientModule {}
