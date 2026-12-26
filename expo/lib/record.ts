// The tested record: the rule run over the bundled June–November 2026 candles, once per launch.
import data from "./data/candles.json";
import { byPeriod, type Candle, run, type Stats, stats, type Trade } from "./strategy";

export const COINS = ["BTC", "ETH"] as const;
export type Coin = (typeof COINS)[number];

export const PERIODS = { first: "June to September", later: "October and November" } as const;

export interface CoinRecord {
  trades: Trade[];
  all: Stats;
  first: Stats;
  later: Stats;
}

const candles = data as unknown as Record<Coin, Candle[]>;
const cache: Partial<Record<Coin, CoinRecord>> = {};

export function recordFor(coin: Coin): CoinRecord {
  const cached = cache[coin];
  if (cached) return cached;
  const trades = run(candles[coin]).trades;
  const periods = byPeriod(trades);
  const record = { trades, all: stats(trades), first: stats(periods.first), later: stats(periods.later) };
  cache[coin] = record;
  return record;
}

export function isCoin(value: unknown): value is Coin {
  return value === "BTC" || value === "ETH";
}
