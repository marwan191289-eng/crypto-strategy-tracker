import { Stack, useLocalSearchParams } from "expo-router";
import { FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PeriodFigures } from "@/components/PeriodFigures";
import { Tally } from "@/components/Tally";
import { day, price, signedPct } from "@/lib/format";
import { readable } from "@/lib/layout";
import { isCoin, recordFor } from "@/lib/record";
import type { Trade } from "@/lib/strategy";

const REASONS = { TARGET: "reached its target", STOP: "hit its stop", TIME: "closed after 8 days" } as const;

function TradeRow({ trade }: { trade: Trade }) {
  const won = trade.net > 0;
  return (
    <View className="flex-row items-center justify-between px-margin" style={{ minHeight: 60 }}>
      <View className="flex-1">
        <Text className="text-[17px] text-foreground">
          {trade.side === "long" ? "Long" : "Short"} from {price(trade.entry)}
        </Text>
        <Text className="text-[13px] text-muted-foreground">
          {day(trade.entryTime)}, {REASONS[trade.reason]}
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

export default function CoinRecordScreen() {
  const { coin } = useLocalSearchParams<{ coin: string }>();
  const insets = useSafeAreaInsets();
  const symbol = isCoin(coin) ? coin : "BTC";
  const record = recordFor(symbol);
  const newestFirst = [...record.trades].reverse();
  const typicalWin = record.all.wins
    ? (100 * record.trades.filter((t) => t.net > 0).reduce((sum, t) => sum + t.net, 0)) / record.all.wins
    : 0;

  return (
    <>
      <Stack.Screen options={{ title: `${symbol} record` }} />
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingBottom: insets.bottom + 32 }}
        data={newestFirst}
        keyExtractor={(t) => String(t.entryTime)}
        renderItem={({ item }) => <TradeRow trade={item} />}
        ItemSeparatorComponent={() => <View className="ml-margin h-hairline bg-border" />}
        ListHeaderComponent={
          <View className="px-margin pb-item pt-inset">
            <Tally trades={record.trades} className="mb-inset" />
            <PeriodFigures record={record} />
            <Text className="mt-group text-[17px] text-foreground" style={{ lineHeight: 22 }}>
              A typical win is {signedPct(typicalWin)}. The worst trade lost {signedPct(record.all.worstPct).slice(1)},
              and the deepest slide from a high was {record.all.drawdownPct.toFixed(1)}%.
            </Text>
            <Text className="mt-group text-[22px] font-semibold text-foreground">Trades, newest first</Text>
          </View>
        }
      />
    </>
  );
}
