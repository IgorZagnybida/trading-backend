export const TICK_EVENT = "symbol.tick";

export interface TickEvent {
  name: string;
  providerSymbol: string;
  price: number;
  timestamp: number;
}
