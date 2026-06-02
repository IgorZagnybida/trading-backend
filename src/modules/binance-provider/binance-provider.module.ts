import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { SymbolEntity, SymbolSchema } from "../symbols/schemas/symbol.schema";
import { BinanceProviderService } from "./binance-provider.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SymbolEntity.name, schema: SymbolSchema },
    ]),
  ],
  providers: [BinanceProviderService],
  exports: [BinanceProviderService],
})
export class BinanceProviderModule {}
