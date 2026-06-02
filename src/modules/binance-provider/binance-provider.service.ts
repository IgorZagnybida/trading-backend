import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/mongoose";
import { WebsocketStream } from "@binance/connector-typescript";
import { Model } from "mongoose";
import { TICK_EVENT, TickEvent } from "../../events/tick.event";
import { SymbolEntity, SymbolDocument } from "../symbols/schemas/symbol.schema";

interface BinanceStreamMessage {
  e?: string;
  E?: number;
  s?: string;
  p?: string;
  c?: string;
  T?: number;
}

interface BinanceCombinedStreamMessage {
  stream?: string;
  data?: BinanceStreamMessage;
}

interface ProviderSymbolRef {
  name: string;
  providerSymbol: string;
}

@Injectable()
export class BinanceProviderService
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private readonly logger = new Logger(BinanceProviderService.name);
  private readonly symbolNameByProvider = new Map<string, string>();
  private readonly subscribed = new Set<string>();
  private readonly lastPersistedAt = new Map<string, number>();
  private stream: WebsocketStream | null = null;
  private hasOpened = false;
  private resubscribeInProgress = false;

  constructor(
    private readonly config: ConfigService,
    private readonly events: EventEmitter2,
    @InjectModel(SymbolEntity.name)
    private readonly symbolModel: Model<SymbolDocument>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const symbols = await this.symbolModel
      .find()
      .select("name providerSymbol")
      .exec();

    this.rememberSymbols(
      symbols.map((symbol) => ({
        name: symbol.name,
        providerSymbol: symbol.providerSymbol,
      })),
    );

    if (this.subscribed.size === 0) {
      this.logger.log("No symbols to subscribe on Binance bootstrap");
      return;
    }

    this.subscribeStreams(this.streamsFromSubscribed());
    this.logger.log(
      `Subscribed to ${this.subscribed.size} Binance symbol stream(s) on bootstrap`,
    );
  }

  onApplicationShutdown(): void {
    this.disconnect();
  }

  subscribe(ref: ProviderSymbolRef): void {
    const providerSymbol = this.normalizeProviderSymbol(ref.providerSymbol);
    if (!providerSymbol) {
      return;
    }

    this.symbolNameByProvider.set(providerSymbol, ref.name);
    if (this.subscribed.has(providerSymbol)) {
      return;
    }

    this.subscribed.add(providerSymbol);
    this.subscribeStreams([this.streamName(providerSymbol)]);
    this.logger.log(`Subscribed Binance stream for ${providerSymbol}`);
  }

  unsubscribe(providerSymbol: string): void {
    const normalized = this.normalizeProviderSymbol(providerSymbol);
    if (!normalized) {
      return;
    }

    this.symbolNameByProvider.delete(normalized);
    if (!this.subscribed.delete(normalized)) {
      return;
    }

    const streamName = this.streamName(normalized);
    if (this.stream?.isConnected()) {
      try {
        this.stream.unsubscribe(streamName);
      } catch (err) {
        this.logger.warn(
          `Could not unsubscribe Binance stream ${streamName}: ${(err as Error).message}`,
        );
      }
    }

    this.lastPersistedAt.delete(normalized);
    this.logger.log(`Unsubscribed Binance stream for ${normalized}`);

    if (this.subscribed.size === 0) {
      this.disconnect();
    }
  }

  updateSubscription(
    previous: ProviderSymbolRef,
    next: ProviderSymbolRef,
  ): void {
    const previousProviderSymbol = this.normalizeProviderSymbol(
      previous.providerSymbol,
    );
    const nextProviderSymbol = this.normalizeProviderSymbol(
      next.providerSymbol,
    );

    if (!nextProviderSymbol) {
      return;
    }

    if (
      previousProviderSymbol &&
      previousProviderSymbol !== nextProviderSymbol
    ) {
      this.unsubscribe(previousProviderSymbol);
      this.subscribe(next);
      return;
    }

    this.symbolNameByProvider.set(nextProviderSymbol, next.name);
    if (!this.subscribed.has(nextProviderSymbol)) {
      this.subscribe(next);
    }
  }

  getSubscribedSymbols(): string[] {
    return Array.from(this.subscribed.values());
  }

  private rememberSymbols(symbols: ProviderSymbolRef[]): void {
    for (const symbol of symbols) {
      const providerSymbol = this.normalizeProviderSymbol(
        symbol.providerSymbol,
      );
      if (!providerSymbol) {
        continue;
      }
      this.symbolNameByProvider.set(providerSymbol, symbol.name);
      this.subscribed.add(providerSymbol);
    }
  }

  private subscribeStreams(streams: string[]): void {
    if (streams.length === 0) {
      return;
    }

    try {
      this.ensureStream().subscribe(streams);
    } catch (err) {
      this.logger.error(
        `Failed to subscribe Binance streams: ${(err as Error).message}`,
      );
    }
  }

  private resubscribeAll(): void {
    const stream = this.stream;
    if (
      this.resubscribeInProgress ||
      this.subscribed.size === 0 ||
      !stream?.isConnected()
    ) {
      return;
    }

    const streams = this.streamsFromSubscribed();
    if (streams.length === 0) {
      return;
    }

    this.resubscribeInProgress = true;
    try {
      stream.subscribe(streams);
      this.logger.log(`Re-subscribed ${streams.length} Binance stream(s)`);
    } catch (err) {
      this.logger.error(
        `Failed to re-subscribe Binance streams: ${(err as Error).message}`,
      );
    } finally {
      this.resubscribeInProgress = false;
    }
  }

  private ensureStream(): WebsocketStream {
    if (this.stream) {
      return this.stream;
    }

    this.hasOpened = false;
    this.stream = new WebsocketStream({
      wsURL: this.config.getOrThrow<string>("binance.wsBaseUrl"),
      combinedStreams: true,
      reconnectDelay: 5000,
      callbacks: {
        open: () => {
          this.logger.log("Connected to Binance WebSocket stream");
          if (this.hasOpened) {
            this.resubscribeAll();
            return;
          }
          this.hasOpened = true;
        },
        close: () => this.logger.warn("Disconnected from Binance WebSocket"),
        error: () => this.logger.error("Binance WebSocket error"),
        message: (data) => this.handleMessage(data),
      },
    });

    return this.stream;
  }

  private disconnect(): void {
    if (!this.stream) {
      return;
    }

    this.stream.disconnect();
    this.stream = null;
    this.hasOpened = false;
    this.resubscribeInProgress = false;
  }

  private handleMessage(data: string): void {
    const message = this.parseMessage(data);
    if (!message) {
      return;
    }

    const providerSymbol = this.normalizeProviderSymbol(message.s);
    const name = this.symbolNameByProvider.get(providerSymbol);
    if (!name) {
      return;
    }

    const price = this.parsePrice(message);
    if (price === null) {
      return;
    }

    const tick: TickEvent = {
      name,
      providerSymbol,
      price,
      timestamp: this.parseTimestamp(message),
    };

    this.events.emit(TICK_EVENT, tick);
    void this.persistPrice(providerSymbol, price);
  }

  private parseMessage(data: string): BinanceStreamMessage | null {
    try {
      const parsed = JSON.parse(data) as
        | BinanceStreamMessage
        | BinanceCombinedStreamMessage;
      if (!parsed || typeof parsed !== "object") {
        return null;
      }
      if ("data" in parsed && parsed.data) {
        return parsed.data;
      }
      if ("result" in parsed) {
        return null;
      }
      return parsed as BinanceStreamMessage;
    } catch (err) {
      this.logger.warn(
        `Could not parse Binance message: ${(err as Error).message}`,
      );
      return null;
    }
  }

  private parsePrice(message: BinanceStreamMessage): number | null {
    const rawPrice = message.p ?? message.c;
    const price = rawPrice === undefined ? Number.NaN : Number(rawPrice);
    return Number.isFinite(price) ? price : null;
  }

  private parseTimestamp(message: BinanceStreamMessage): number {
    return message.E ?? message.T ?? Date.now();
  }

  private async persistPrice(
    providerSymbol: string,
    price: number,
  ): Promise<void> {
    const now = Date.now();
    const previous = this.lastPersistedAt.get(providerSymbol) ?? 0;
    if (now - previous < 1000) {
      return;
    }

    this.lastPersistedAt.set(providerSymbol, now);
    try {
      await this.symbolModel
        .updateOne({ providerSymbol }, { $set: { price } })
        .exec();
    } catch (err) {
      this.logger.warn(
        `Could not persist price for ${providerSymbol}: ${(err as Error).message}`,
      );
    }
  }

  private streamsFromSubscribed(): string[] {
    return Array.from(this.subscribed.values()).map((providerSymbol) =>
      this.streamName(providerSymbol),
    );
  }

  private streamName(providerSymbol: string): string {
    return `${providerSymbol.toLowerCase()}@aggTrade`;
  }

  private normalizeProviderSymbol(providerSymbol: string | undefined): string {
    return providerSymbol?.trim().toUpperCase() ?? "";
  }
}
