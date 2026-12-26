// The bundled 4-hour candles, 2022 to November 2026, packed as a start time and a flat open/high/low/close list.
import type { Candle } from "../strategy";
import raw from "./candles.json";

const STEP = 4 * 60 * 60;
const packed = raw as Record<"BTC" | "ETH", { start: number; ohlc: number[] }>;

export function bundledCandles(coin: "BTC" | "ETH"): Candle[] {
  const { start, ohlc } = packed[coin];
  const candles: Candle[] = [];
  for (let i = 0; i < ohlc.length; i += 4) {
    candles.push([start + (i / 4) * STEP, ohlc[i], ohlc[i + 1], ohlc[i + 2], ohlc[i + 3]]);
  }
  return candles;
}
