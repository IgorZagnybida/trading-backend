import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class BinanceProviderService implements OnApplicationBootstrap {
  private readonly logger = new Logger(BinanceProviderService.name);
  /** providerSymbols we are currently subscribed to */
  private readonly subscribed = new Set<string>();

  constructor(private readonly config: ConfigService) {}

  async onApplicationBootstrap(): Promise<void> {
    // TODO (commit 12):
    //  1. open a single WebsocketStream (@binance/connector-typescript)
    //  2. load symbols from DB and subscribe to each providerSymbol
    //  3. add reconnect logic that re-subscribes everything in `subscribed`
    this.logger.log("BinanceProvider bootstrap (stub)");
  }

  // TODO (commit 12): subscribe(providerSymbol)   -> stream.trade(providerSymbol)
  // TODO (commit 12): unsubscribe(providerSymbol) -> stream.unsubscribe(...)
  // On message: map providerSymbol -> internal name, then
  //   eventEmitter.emit(TICK_EVENT, { name, providerSymbol, price, timestamp })
}
