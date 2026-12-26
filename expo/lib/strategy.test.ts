import { describe, expect, test } from "bun:test";

import data from "./data/candles.json";
import { byPeriod, type Candle, run, stats, WIN_RATE_TARGET } from "./strategy";

const candles = data as unknown as Record<"BTC" | "ETH", Candle[]>;

// Reference figures from the Python research run on the same June–November 2026 candles, fees and slippage included.
const reference = {
  BTC: { first: { trades: 29, winRate: 93.1, netPct: 4.76 }, later: { trades: 17, winRate: 88.2, netPct: 0.71 } },
  ETH: { first: { trades: 29, winRate: 100, netPct: 17.13 }, later: { trades: 16, winRate: 93.8, netPct: 8.1 } },
} as const;

describe("4-hour pullback rule", () => {
  for (const coin of ["BTC", "ETH"] as const) {
    for (const period of ["first", "later"] as const) {
      test(`${coin} ${period} period wins at least ${WIN_RATE_TARGET}% of trades and ends ahead after fees`, () => {
        const s = stats(byPeriod(run(candles[coin]).trades)[period]);
        const want = reference[coin][period];
        expect(s.trades).toBe(want.trades);
        expect(s.winRate).toBeCloseTo(want.winRate, 1);
        expect(s.netPct).toBeCloseTo(want.netPct, 2);
        expect(s.winRate).toBeGreaterThanOrEqual(WIN_RATE_TARGET);
        expect(s.netPct).toBeGreaterThan(0);
      });
    }
  }

  test("a losing trade counts against the win rate and the net result", () => {
    const s = stats([
      { entryTime: 0, exitTime: 1, side: "long", entry: 100, exit: 101, reason: "TARGET", net: 0.009 },
      { entryTime: 2, exitTime: 3, side: "long", entry: 100, exit: 96, reason: "STOP", net: -0.041 },
    ]);
    expect(s.winRate).toBe(50);
    expect(s.netPct).toBeCloseTo(-3.2, 6);
    expect(s.worstPct).toBeCloseTo(-4.1, 6);
  });
});
