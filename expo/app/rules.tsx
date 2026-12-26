import { Stack } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fill, useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { COINS, recordFor } from "@/lib/record";
import { RULES } from "@/lib/strategy";
import { display } from "@/lib/theme";

function Numbered({ items }: { items: string[] }) {
  const { text } = useI18n();
  return (
    <View className="mt-item gap-inset">
      {items.map((item, i) => (
        <View key={item} className="flex-row gap-item">
          <Text className="text-primary" style={{ fontFamily: display.bold, fontSize: 22, lineHeight: 24, width: 20 }}>
            {i + 1}
          </Text>
          <Text className="flex-1 text-[17px] text-foreground" style={[{ lineHeight: 26 }, text]}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function RulesScreen() {
  const insets = useSafeAreaInsets();
  const { t, dir, text } = useI18n();
  const records = COINS.map(recordFor);
  const total = records.reduce((sum, r) => sum + r.trades.length, 0);
  // How many typical wins the single worst trade cost, on the coin where that ratio is worst.
  const winsPerWorst = Math.round(Math.max(...records.map((r) => Math.abs(r.all.worstPct) / r.typicalWinPct)));

  const steps = [
    fill(t.step1, { trend: RULES.trendLength }),
    fill(t.step2, { n: RULES.rsiLength, low: RULES.rsiLow, high: RULES.rsiHigh }),
    t.step3,
    fill(t.step4, { k: RULES.targetAtr, n: RULES.atrLength }),
    fill(t.step5, { bars: RULES.maxBars, days: RULES.maxBars / 6, stop: RULES.stopAtr }),
  ];
  const risks = [
    fill(t.risk1, { n: winsPerWorst }),
    fill(t.risk2, { total }),
    t.risk3,
    fill(t.risk4, { fee: RULES.feePct }),
    t.risk5,
  ];

  return (
    <>
      <Stack.Screen options={{ title: t.rulesTitle }} />
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, ...dir, paddingHorizontal: 20, paddingTop: 16, paddingBottom: insets.bottom + 32 }}
      >
        <Text className="text-[22px] font-semibold text-foreground" style={[{ lineHeight: 30 }, text]}>
          {t.howItTrades}
        </Text>
        <Numbered items={steps} />
        <Text className="mt-group text-[22px] font-semibold text-foreground" style={[{ lineHeight: 30 }, text]}>
          {t.beforeTrusting}
        </Text>
        <Numbered items={risks} />
        <Text className="mt-group text-[13px] text-muted-foreground" style={[{ lineHeight: 18 }, text]}>
          {t.disclaimer}
        </Text>
      </ScrollView>
    </>
  );
}
