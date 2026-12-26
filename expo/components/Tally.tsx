import { View } from "react-native";

import { fill, useI18n } from "@/lib/i18n";
import { LATER_PERIOD_START, type Trade } from "@/lib/strategy";
import { cn } from "@/lib/utils";

/** One mark per tested trade in order, losses struck in red, with a gap where the later check period starts. */
export function Tally({ trades, className }: { trades: Trade[]; className?: string }) {
  const { t } = useI18n();
  const wins = trades.filter((trade) => trade.net > 0).length;
  const firstLater = trades.findIndex((trade) => trade.entryTime >= LATER_PERIOD_START);
  return (
    <View
      accessible
      accessibilityLabel={fill(t.tallyLabel, { wins, losses: trades.length - wins })}
      className={cn("flex-row flex-wrap items-end", className)}
      style={{ gap: 2 }}
    >
      {trades.map((trade, i) => (
        <View
          key={trade.entryTime}
          className={trade.net > 0 ? "bg-primary" : "bg-destructive"}
          style={{
            width: 3,
            height: trade.net > 0 ? 14 : 22,
            borderRadius: 1.5,
            marginStart: i === firstLater && i > 0 ? 8 : 0,
          }}
        />
      ))}
    </View>
  );
}
