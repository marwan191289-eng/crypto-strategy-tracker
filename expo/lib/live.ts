// Live desk: the rule run over the latest closed 4-hour candles from Binance's public market data.
import { useCallback, useEffect, useRef, useState } from "react";

import { COINS, type Coin } from "./record";
import { type Candle, RULES, run, type Side } from "./strategy";

export interface Desk {
  status: "waiting" | "signal" | "open";
  side?: Side;
  entry?: number;
  target?: number;
  stop?: number;
  /** The latest traded price. */
  price: number;
  /** The 2-candle dip gauge on the last closed candle, 0 to 100. */
  gauge: number;
  trendUp: boolean;
}

type Kline = [openTime: number, open: string, high: string, low: string, close: string, volume: string, closeTime: number];

async function loadDesk(coin: Coin): Promise<Desk> {
  const response = await fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${coin}USDT&interval=4h&limit=1000`);
  if (!response.ok) throw new Error("prices unavailable");
  const rows = (await response.json()) as Kline[];
  const now = Date.now();
  const closed = rows.filter((r) => r[6] < now);
  const current = rows.find((r) => r[6] >= now);
  if (closed.length < RULES.trendLength + 1) throw new Error("not enough history");
  const candles = closed.map((r): Candle => [r[0] / 1000, +r[1], +r[2], +r[3], +r[4]]);
  const result = run(candles);
  const base = { price: current ? +current[4] : result.close, gauge: result.rsi, trendUp: result.trendUp };
  if (result.open) {
    const { side, entry, target, stop } = result.open;
    return { ...base, status: "open", side, entry, target, stop };
  }
  if (result.signal) {
    const dir = result.signal.side === "long" ? 1 : -1;
    const entry = (current ? +current[1] : result.close) * (1 + (dir * RULES.slippageBps) / 10000);
    return {
      ...base,
      status: "signal",
      side: result.signal.side,
      entry,
      target: entry + dir * RULES.targetAtr * result.signal.atr,
      stop: entry - dir * RULES.stopAtr * result.signal.atr,
    };
  }
  return { ...base, status: "waiting" };
}

export interface LiveDesks {
  desks: Record<Coin, Desk> | null;
  loading: boolean;
  failed: boolean;
  updatedAt: Date | null;
  reload: () => Promise<void>;
}

export function useLiveDesks(): LiveDesks {
  const [desks, setDesks] = useState<Record<Coin, Desk> | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const mounted = useRef(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [btc, eth] = await Promise.all(COINS.map(loadDesk));
      if (!mounted.current) return;
      setDesks({ BTC: btc, ETH: eth });
      setUpdatedAt(new Date());
      setFailed(false);
    } catch {
      if (mounted.current) setFailed(true);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void reload();
    return () => {
      mounted.current = false;
    };
  }, [reload]);

  return { desks, loading, failed, updatedAt, reload };
}
