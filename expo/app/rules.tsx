import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { readable } from "@/lib/layout";
import { RULES } from "@/lib/strategy";
import { display } from "@/lib/theme";

const STEPS = [
  `Every 4 hours, when a candle closes, read the trend: price above its ${RULES.trendLength}-candle average is an uptrend, below it is a downtrend.`,
  `In an uptrend, buy when the ${RULES.rsiLength}-candle RSI closes under ${RULES.rsiLow}: a sharp dip. In a downtrend, sell short when it closes over ${RULES.rsiHigh}: a sharp bounce.`,
  "Enter at the open of the next candle. One trade per coin at a time.",
  `Take profit at ${RULES.targetAtr} times the average 4-hour range (ATR ${RULES.atrLength}).`,
  `Stop out at ${RULES.stopAtr} times that range, or close after ${RULES.maxBars} candles, which is 8 days.`,
];

const RISKS = [
  "The wins are small and the losses are large: one stopped trade costs about eight winning ones. The high win rate depends on that trade-off.",
  "The record is 91 trades over six months. That is a small sample, and one more loss in a period would change its result.",
  "This rule is one of 26 that held 80% and ended ahead in both periods, out of 4,032 tested. It was picked with hindsight, so the later period is not independent proof.",
  `Results count a ${RULES.feePct}% fee per side and slippage on market fills. Your exchange may charge more.`,
  "Your earlier breakout rule won 20 to 33% of its trades and lost money in every version, so it is not used here.",
];

function Numbered({ items }: { items: string[] }) {
  return (
    <View className="mt-item gap-inset">
      {items.map((text, i) => (
        <View key={text} className="flex-row gap-item">
          <Text className="text-primary" style={{ fontFamily: display.bold, fontSize: 22, lineHeight: 24, width: 20 }}>
            {i + 1}
          </Text>
          <Text className="flex-1 text-[17px] text-foreground" style={{ lineHeight: 24 }}>
            {text}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function RulesScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 16, paddingBottom: insets.bottom + 32 }}
    >
      <Text className="text-[22px] font-semibold text-foreground">How it trades</Text>
      <Numbered items={STEPS} />
      <Text className="mt-group text-[22px] font-semibold text-foreground">What to know before trusting it</Text>
      <Numbered items={RISKS} />
      <Text className="mt-group text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
        Research only. This app places no orders and nothing here is financial advice.
      </Text>
    </ScrollView>
  );
}
