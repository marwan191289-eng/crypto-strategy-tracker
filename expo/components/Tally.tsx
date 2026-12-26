import { View } from "react-native";

import { LATER_PERIOD_START, type Trade } from "@/lib/strategy";
import { cn } from "@/lib/utils";

/** One mark per tested trade in order, losses struck in red, with a gap where the later check period starts. */
export function Tally({ trades, className }: { trades: Trade[]; className?: string }) {
  const wins = trades.filter((t) => t.net > 0).length;
  const firstLater = trades.findIndex((t) => t.entryTime >= LATER_PERIOD_START);
  return (
    <View
      accessible
      accessibilityLabel={`${wins} winning trades and ${trades.length - wins} losing trades, in order`}
      className={cn("flex-row flex-wrap items-end", className)}
      style={{ gap: 3 }}
    >
      {trades.map((t, i) => (
        <View
          key={t.entryTime}
          className={t.net > 0 ? "bg-primary" : "bg-destructive"}
          style={{ width: 4, height: t.net > 0 ? 18 : 26, borderRadius: 2, marginLeft: i === firstLater && i > 0 ? 9 : 0 }}
        />
      ))}
    </View>
  );
}
