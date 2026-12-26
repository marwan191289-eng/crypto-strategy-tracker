// The WARROOM 4-hour pullback rule: indicators, the trade simulator and its statistics. Pure logic, no React Native.

/** One 4-hour candle: open time in seconds (UTC), open, high, low, close. */
export type Candle = [time: number, open: number, high: number, low: number, close: number];
export type Side = "long" | "short";
export type ExitReason = "TARGET" | "STOP" | "TIME";

export const RULES = {
  rsiLength: 2,
  rsiLow: 5,
  rsiHigh: 95,
  trendLength: 100,
  atrLength: 14,
  targetAtr: 0.35,
  stopAtr: 10,
  maxBars: 36,
  /** Fee per side, in percent of the position. */
  feePct: 0.05,
  /** Slippage per market fill, in basis points. */
  slippageBps: 2,
} as const;

/** The win rate the rule is held to, in percent. */
export const WIN_RATE_TARGET = 80;
/** Trades entered from this moment on belong to the later check period, which the rule was not chosen on. */
export const LATER_PERIOD_START = Date.UTC(2026, 0, 1) / 1000;

export interface Trade {
  entryTime: number;
  exitTime: number;
  side: Side;
  entry: number;
  exit: number;
  reason: ExitReason;
  /** Net return on the position after fees and slippage, as a fraction. */
  net: number;
}

export interface OpenTrade {
  side: Side;
  entryTime: number;
  entry: number;
  target: number;
  stop: number;
}

export interface Signal {
  side: Side;
  /** The 4-hour average range the target and stop are measured in. */
  atr: number;
}

export interface Run {
  trades: Trade[];
  /** A trade entered and not yet closed by the last candle. */
  open: OpenTrade | null;
  /** A signal on the last candle, to be entered at the next candle's open. */
  signal: Signal | null;
  rsi: number;
  trendUp: boolean;
  close: number;
}

export interface Stats {
  trades: number;
  wins: number;
  /** Percent of trades that ended with a net gain. */
  winRate: number;
  /** Net gains divided by net losses; Infinity when there were no losses. */
  profitFactor: number;
  /** Sum of the trades' net returns, in percent of the position. */
  netPct: number;
  /** Deepest fall from a running high of that sum, in percent. */
  drawdownPct: number;
  /** The worst single trade, in percent. */
  worstPct: number;
}

/** Exponential average seeded on the first finite value, NaN until `minPeriods` values were seen. */
function ewm(values: number[], alpha: number, minPeriods: number): number[] {
  const out = new Array<number>(values.length).fill(NaN);
  let prev = NaN;
  let seen = 0;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (!Number.isFinite(v)) continue;
    prev = Number.isFinite(prev) ? prev + alpha * (v - prev) : v;
    seen++;
    if (seen >= minPeriods) out[i] = prev;
  }
  return out;
}

export function indicators(candles: Candle[]) {
  const close = candles.map((c) => c[4]);
  const up: number[] = [NaN];
  const down: number[] = [NaN];
  const range: number[] = [];
  for (let i = 0; i < candles.length; i++) {
    const [, , high, low] = candles[i];
    if (i === 0) {
      range.push(high - low);
      continue;
    }
    const change = close[i] - close[i - 1];
    up.push(Math.max(change, 0));
    down.push(Math.max(-change, 0));
    range.push(Math.max(high - low, Math.abs(high - close[i - 1]), Math.abs(low - close[i - 1])));
  }
  const avgUp = ewm(up, 1 / RULES.rsiLength, RULES.rsiLength);
  const avgDown = ewm(down, 1 / RULES.rsiLength, RULES.rsiLength);
  const rsi = avgUp.map((u, i) => (u + avgDown[i] > 0 ? (100 * u) / (u + avgDown[i]) : NaN));
  const atr = ewm(range, 1 / RULES.atrLength, RULES.atrLength);
  const trend = ewm(close, 2 / (RULES.trendLength + 1), RULES.trendLength);
  return { rsi, atr, trend };
}

/** Runs the rule over the candles: a signal on one candle is entered at the next candle's open. */
export function run(candles: Candle[]): Run {
  const { rsi, atr, trend } = indicators(candles);
  const n = candles.length;
  const slip = RULES.slippageBps / 10000;
  const fee = RULES.feePct / 100;
  const signalAt = (i: number): Side | null => {
    if (!Number.isFinite(trend[i]) || !Number.isFinite(rsi[i]) || !Number.isFinite(atr[i])) return null;
    const close = candles[i][4];
    if (rsi[i] < RULES.rsiLow && close > trend[i]) return "long";
    if (rsi[i] > RULES.rsiHigh && close < trend[i]) return "short";
    return null;
  };

  const trades: Trade[] = [];
  let open: OpenTrade | null = null;
  let i = 0;
  while (i < n - 1) {
    const side = signalAt(i);
    if (!side) {
      i++;
      continue;
    }
    const dir = side === "long" ? 1 : -1;
    const first = i + 1;
    const entry = candles[first][1] * (1 + dir * slip);
    const target = entry + dir * RULES.targetAtr * atr[i];
    const stop = entry - dir * RULES.stopAtr * atr[i];
    let exit: number | null = null;
    let reason: ExitReason = "TIME";
    let k = first;
    for (; k < n; k++) {
      const [, o, high, low, close] = candles[k];
      // When one candle touches both, the stop is counted first.
      if (dir === 1 ? low <= stop : high >= stop) {
        exit = (dir === 1 ? Math.min(o, stop) : Math.max(o, stop)) * (1 - dir * slip);
        reason = "STOP";
        break;
      }
      if (dir === 1 ? high >= target : low <= target) {
        exit = target;
        reason = "TARGET";
        break;
      }
      if (k - first + 1 >= RULES.maxBars) {
        exit = close * (1 - dir * slip);
        reason = "TIME";
        break;
      }
    }
    if (exit === null) {
      open = { side, entryTime: candles[first][0], entry, target, stop };
      i = n;
      break;
    }
    trades.push({
      entryTime: candles[first][0],
      exitTime: candles[k][0],
      side,
      entry,
      exit,
      reason,
      net: (dir * (exit - entry)) / entry - 2 * fee,
    });
    i = k + 1;
  }

  const last = n - 1;
  const lastSide = !open && i === last ? signalAt(last) : null;
  return {
    trades,
    open,
    signal: lastSide ? { side: lastSide, atr: atr[last] } : null,
    rsi: rsi[last],
    trendUp: candles[last][4] > trend[last],
    close: candles[last][4],
  };
}

export function stats(trades: Trade[]): Stats {
  let wins = 0;
  let gain = 0;
  let loss = 0;
  let sum = 0;
  let peak = 0;
  let drawdown = 0;
  let worst = 0;
  for (const t of trades) {
    if (t.net > 0) {
      wins++;
      gain += t.net;
    } else {
      loss -= t.net;
    }
    sum += t.net;
    peak = Math.max(peak, sum);
    drawdown = Math.max(drawdown, peak - sum);
    worst = Math.min(worst, t.net);
  }
  return {
    trades: trades.length,
    wins,
    winRate: trades.length ? (100 * wins) / trades.length : 0,
    profitFactor: loss > 0 ? gain / loss : Infinity,
    netPct: 100 * sum,
    drawdownPct: 100 * drawdown,
    worstPct: 100 * worst,
  };
}

/** Splits trades into the first period and the later check period, by entry time. */
export function byPeriod(trades: Trade[]): { first: Trade[]; later: Trade[] } {
  return {
    first: trades.filter((t) => t.entryTime < LATER_PERIOD_START),
    later: trades.filter((t) => t.entryTime >= LATER_PERIOD_START),
  };
}

/** Groups trades by the UTC year they were entered in, oldest year first. */
export function byYear(trades: Trade[]): { year: number; trades: Trade[] }[] {
  const years = new Map<number, Trade[]>();
  for (const t of trades) {
    const year = new Date(t.entryTime * 1000).getUTCFullYear();
    const list = years.get(year);
    if (list) list.push(t);
    else years.set(year, [t]);
  }
  return [...years.entries()].sort((a, b) => a[0] - b[0]).map(([year, list]) => ({ year, trades: list }));
}
