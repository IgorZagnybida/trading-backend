import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { BinanceProviderModule } from "../binance-provider/binance-provider.module";
import { SymbolEntity, SymbolSchema } from "./schemas/symbol.schema";
import { SymbolsService } from "./symbols.service";
import { SymbolsController } from "./symbols.controller";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SymbolEntity.name, schema: SymbolSchema },
    ]),
    BinanceProviderModule,
  ],
  controllers: [SymbolsController],
  providers: [SymbolsService],
  exports: [SymbolsService, MongooseModule],
})
export class SymbolsModule {}
