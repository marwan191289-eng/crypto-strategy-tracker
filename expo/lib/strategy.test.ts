import { describe, expect, test } from "bun:test";

import { bundledCandles } from "./data/candles";
import { byPeriod, byYear, run, stats, WIN_RATE_TARGET } from "./strategy";

// Reference figures from the independent Python research run on the same 2022–2026 candles, fees and slippage included.
// "first" is 2022–2025, the years the rule was chosen on; "later" is 2026, checked afterwards.
const reference = {
  "BTC": {
    "first": {
      "trades": 155,
      "winRate": 98.71,
      "netPct": 43.02
    },
    "later": {
      "trades": 32,
      "winRate": 96.88,
      "netPct": 11.31
    }
  },
  "ETH": {
    "first": {
      "trades": 159,
      "winRate": 96.86,
      "netPct": 58.65
    },
    "later": {
      "trades": 35,
      "winRate": 97.14,
      "netPct": 12.91
    }
  }
} as const;

describe("4-hour pullback rule", () => {
  for (const coin of ["BTC", "ETH"] as const) {
    const trades = run(bundledCandles(coin)).trades;

    for (const period of ["first", "later"] as const) {
      test(`${coin} ${period} period wins at least ${WIN_RATE_TARGET}% of trades and ends ahead after fees`, () => {
        const s = stats(byPeriod(trades)[period]);
        const want = reference[coin][period];
        expect(s.trades).toBe(want.trades);
        expect(s.winRate).toBeCloseTo(want.winRate, 1);
        expect(s.netPct).toBeCloseTo(want.netPct, 1);
        expect(s.winRate).toBeGreaterThanOrEqual(WIN_RATE_TARGET);
        expect(s.netPct).toBeGreaterThan(0);
      });
    }

    test(`${coin} wins at least ${WIN_RATE_TARGET}% and ends ahead in every year from 2022 to 2026`, () => {
      const years = byYear(trades);
      expect(years.map((y) => y.year)).toEqual([2022, 2023, 2024, 2025, 2026]);
      for (const y of years) {
        const s = stats(y.trades);
        expect(s.winRate).toBeGreaterThanOrEqual(WIN_RATE_TARGET);
        expect(s.netPct).toBeGreaterThan(0);
      }
    });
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
