import { Stack, useLocalSearchParams } from "expo-router";
import { FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PeriodFigures } from "@/components/PeriodFigures";
import { Tally } from "@/components/Tally";
import { day, pct, price, signedPct } from "@/lib/format";
import { fill, useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { type CoinRecord, isCoin, recordFor } from "@/lib/record";
import { RULES, type Trade } from "@/lib/strategy";
import { display } from "@/lib/theme";

function TradeRow({ trade }: { trade: Trade }) {
  const { t, text } = useI18n();
  const won = trade.net > 0;
  const reason =
    trade.reason === "TARGET"
      ? t.reasonTarget
      : trade.reason === "STOP"
        ? t.reasonStop
        : fill(t.reasonTime, { days: RULES.maxBars / 6 });
  return (
    <View className="flex-row items-center justify-between gap-item px-margin" style={{ minHeight: 60 }}>
      <View className="flex-1">
        <Text className="text-[17px] text-foreground" style={text}>
          {fill(trade.side === "long" ? t.longFrom : t.shortFrom, { price: price(trade.entry) })}
        </Text>
        <Text className="text-[13px] text-muted-foreground" style={text}>
          {day(trade.entryTime, t.months)}
          {t.comma} {reason}
        </Text>
      </View>
      <Text
        className={won ? "text-[17px] font-semibold text-foreground" : "text-[17px] font-semibold text-destructive"}
        style={{ fontVariant: ["tabular-nums"] }}
      >
        {signedPct(100 * trade.net)}
      </Text>
    </View>
  );
}

function YearRow({ year }: { year: CoinRecord["years"][number] }) {
  const { t, text } = useI18n();
  return (
    <View className="mt-inset">
      <View className="flex-row items-baseline justify-between">
        <Text className="text-foreground" style={{ fontFamily: display.bold, fontSize: 22, lineHeight: 28 }}>
          {year.year}
        </Text>
        <Text className="text-[17px] font-semibold text-foreground">
          {Math.round(year.stats.winRate)}
          {t.wonUnit}
        </Text>
      </View>
      <Tally trades={year.trades} className="my-inline" />
      <Text className="text-[13px] text-muted-foreground" style={text}>
        {fill(t.periodCaption, { wins: year.stats.wins, n: year.stats.trades, net: signedPct(year.stats.netPct, 1) })}
      </Text>
    </View>
  );
}

export default function CoinRecordScreen() {
  const { coin } = useLocalSearchParams<{ coin: string }>();
  const insets = useSafeAreaInsets();
  const { t, dir, text } = useI18n();
  const symbol = isCoin(coin) ? coin : "BTC";
  const record = recordFor(symbol);
  const newestFirst = [...record.trades].reverse();

  return (
    <>
      <Stack.Screen options={{ title: fill(t.coinTitle, { coin: symbol }) }} />
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, ...dir, paddingBottom: insets.bottom + 32 }}
        data={newestFirst}
        keyExtractor={(trade) => String(trade.entryTime)}
        renderItem={({ item }) => <TradeRow trade={item} />}
        ItemSeparatorComponent={() => <View className="ms-margin h-hairline bg-border" />}
        ListHeaderComponent={
          <View className="px-margin pb-item pt-inset">
            <PeriodFigures record={record} />
            <Text className="mt-group text-[17px] text-foreground" style={[{ lineHeight: 24 }, text]}>
              {fill(t.coinSummary, {
                avg: signedPct(record.typicalWinPct),
                worst: pct(record.all.worstPct),
                drawdown: pct(record.all.drawdownPct, 1),
              })}
            </Text>
            <Text className="mt-group text-[22px] font-semibold text-foreground" style={[{ lineHeight: 30 }, text]}>
              {t.yearByYear}
            </Text>
            {[...record.years].reverse().map((year) => (
              <YearRow key={year.year} year={year} />
            ))}
            <Text className="mt-group text-[22px] font-semibold text-foreground" style={[{ lineHeight: 30 }, text]}>
              {t.tradesNewest}
            </Text>
          </View>
        }
      />
    </>
  );
}
