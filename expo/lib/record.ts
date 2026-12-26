// The tested record: the rule run over the bundled 2022–2026 candles, once per launch.
import { bundledCandles } from "./data/candles";
import { byPeriod, byYear, run, type Stats, stats, type Trade } from "./strategy";

export const COINS = ["BTC", "ETH"] as const;
export type Coin = (typeof COINS)[number];

export interface CoinRecord {
  trades: Trade[];
  all: Stats;
  /** The years the rule was chosen on. */
  first: Stats;
  /** The year it was checked on afterwards. */
  later: Stats;
  years: { year: number; trades: Trade[]; stats: Stats }[];
  /** The average winning trade, in percent. */
  typicalWinPct: number;
}

const cache: Partial<Record<Coin, CoinRecord>> = {};

export function recordFor(coin: Coin): CoinRecord {
  const cached = cache[coin];
  if (cached) return cached;
  const trades = run(bundledCandles(coin)).trades;
  const periods = byPeriod(trades);
  const all = stats(trades);
  const gains = trades.reduce((sum, t) => (t.net > 0 ? sum + t.net : sum), 0);
  const record: CoinRecord = {
    trades,
    all,
    first: stats(periods.first),
    later: stats(periods.later),
    years: byYear(trades).map((y) => ({ ...y, stats: stats(y.trades) })),
    typicalWinPct: all.wins ? (100 * gains) / all.wins : 0,
  };
  cache[coin] = record;
  return record;
}

export function isCoin(value: unknown): value is Coin {
  return value === "BTC" || value === "ETH";
}
