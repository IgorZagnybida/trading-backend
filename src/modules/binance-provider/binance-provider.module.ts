import { Module } from "@nestjs/common";
import { BinanceProviderService } from "./binance-provider.service";

@Module({
  providers: [BinanceProviderService],
  exports: [BinanceProviderService],
})
export class BinanceProviderModule {}
