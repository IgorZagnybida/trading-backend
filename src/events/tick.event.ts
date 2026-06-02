export const TICK_EVENT = "symbol.tick";

/**
 * Emitted by BinanceProvider (commit 12) and consumed by ClientGateway.
 * providerSymbol (e.g. BTCUSDT) is already mapped to the client-facing `name`.
 */
export interface TickEvent {
  name: string;
  providerSymbol: string;
  price: number;
  timestamp: number;
}
