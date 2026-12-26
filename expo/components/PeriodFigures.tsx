import { Text, View } from "react-native";

import { signedPct } from "@/lib/format";
import { fill, useI18n } from "@/lib/i18n";
import type { CoinRecord } from "@/lib/record";
import type { Stats } from "@/lib/strategy";
import { display } from "@/lib/theme";

function Period({ label, stats }: { label: string; stats: Stats }) {
  const { t, rtl, text } = useI18n();
  return (
    <View className="flex-1">
      <Text className="text-[13px] text-muted-foreground" style={text}>
        {label}
      </Text>
      <View className="flex-row items-baseline">
        <Text
          className="text-foreground"
          style={{ fontFamily: display.bold, fontSize: 44, lineHeight: 52, fontVariant: ["tabular-nums"] }}
        >
          {Math.round(stats.winRate)}
        </Text>
        <Text
          className="ms-inline text-foreground"
          style={rtl ? { fontSize: 17, lineHeight: 28, fontWeight: "600" } : { fontFamily: display.semibold, fontSize: 22, lineHeight: 28 }}
        >
          {t.wonUnit}
        </Text>
      </View>
      <Text className="text-[15px] text-muted-foreground" style={text}>
        {fill(t.periodCaption, { wins: stats.wins, n: stats.trades, net: signedPct(stats.netPct, 1) })}
      </Text>
    </View>
  );
}

/** The win rate of the years the rule was chosen on and of the year it was checked on, side by side. */
export function PeriodFigures({ record }: { record: CoinRecord }) {
  const { t } = useI18n();
  return (
    <View className="flex-row gap-inset">
      <Period label={t.periodFirst} stats={record.first} />
      <Period label={t.periodLater} stats={record.later} />
    </View>
  );
}
