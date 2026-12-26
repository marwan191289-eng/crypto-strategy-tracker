import { Text, View } from "react-native";

import { signedPct } from "@/lib/format";
import { type CoinRecord, PERIODS } from "@/lib/record";
import type { Stats } from "@/lib/strategy";
import { display } from "@/lib/theme";

function Period({ label, stats }: { label: string; stats: Stats }) {
  return (
    <View className="flex-1">
      <Text className="text-[13px] text-muted-foreground">{label}</Text>
      <View className="flex-row items-baseline">
        <Text
          className="text-foreground"
          style={{ fontFamily: display.bold, fontSize: 44, lineHeight: 52, fontVariant: ["tabular-nums"] }}
        >
          {Math.round(stats.winRate)}
        </Text>
        <Text className="ml-inline text-foreground" style={{ fontFamily: display.semibold, fontSize: 22, lineHeight: 28 }}>
          % won
        </Text>
      </View>
      <Text className="text-[15px] text-muted-foreground">
        {stats.wins} of {stats.trades} trades, {signedPct(stats.netPct, 1)} after fees
      </Text>
    </View>
  );
}

/** The win rate of the two test periods, side by side. */
export function PeriodFigures({ record }: { record: CoinRecord }) {
  return (
    <View className="flex-row gap-inset">
      <Period label={PERIODS.first} stats={record.first} />
      <Period label={PERIODS.later} stats={record.later} />
    </View>
  );
}
