import { Link } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PeriodFigures } from "@/components/PeriodFigures";
import { Tally } from "@/components/Tally";
import { DisplayText } from "@/components/ui/DisplayText";
import { clock, price } from "@/lib/format";
import { readable } from "@/lib/layout";
import { type Desk, useLiveDesks } from "@/lib/live";
import { COINS, type Coin, recordFor } from "@/lib/record";
import { RULES } from "@/lib/strategy";
import { symbolProps } from "@/lib/symbols";
import { board, display, useThemeColors } from "@/lib/theme";

const NAMES: Record<Coin, string> = { BTC: "Bitcoin", ETH: "Ethereum" };

function statusWord(desk: Desk): string {
  if (desk.status === "waiting") return "STAND BY";
  const side = desk.side === "long" ? "LONG" : "SHORT";
  return desk.status === "signal" ? `GO ${side}` : `IN ${side}`;
}

function statusDetail(desk: Desk): string {
  if (desk.status === "waiting") {
    const gauge = Math.round(desk.gauge);
    return desk.trendUp
      ? `Uptrend. Buys a dip when the gauge closes under ${RULES.rsiLow}, now ${gauge}.`
      : `Downtrend. Sells a bounce when the gauge closes over ${RULES.rsiHigh}, now ${gauge}.`;
  }
  return `Entry ${price(desk.entry ?? 0)}, target ${price(desk.target ?? 0)}, stop ${price(desk.stop ?? 0)}`;
}

function BoardLine({ coin, desk }: { coin: Coin; desk: Desk | null }) {
  const active = desk !== null && desk.status !== "waiting";
  return (
    <View accessible accessibilityLabel={desk ? `${NAMES[coin]}: ${statusWord(desk)}. ${statusDetail(desk)}` : NAMES[coin]}>
      <View className="flex-row items-baseline justify-between">
        <Text style={{ color: board.quiet, fontFamily: display.semibold, fontSize: 22, lineHeight: 28, letterSpacing: 1 }}>
          {coin}
        </Text>
        {desk ? (
          <Text style={{ color: board.quiet, fontSize: 15, fontVariant: ["tabular-nums"] }}>{price(desk.price)}</Text>
        ) : null}
      </View>
      {desk ? (
        <>
          <DisplayText
            size={64}
            family={display.bold}
            letterSpacing={1}
            fit
            style={{ color: active ? board.lamp : board.ink, lineHeight: 74 }}
          >
            {statusWord(desk)}
          </DisplayText>
          <Text style={{ color: board.ink, fontSize: 15, lineHeight: 20 }}>{statusDetail(desk)}</Text>
        </>
      ) : (
        <>
          <View style={{ backgroundColor: board.fill, height: 58, width: "70%", borderRadius: 12, marginVertical: 8 }} />
          <View style={{ backgroundColor: board.fill, height: 16, width: "90%", borderRadius: 8 }} />
        </>
      )}
    </View>
  );
}

export default function DeskScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const live = useLiveDesks();
  const stale = live.failed && live.desks === null;

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        refreshControl={
          <RefreshControl refreshing={live.loading && live.desks !== null} onRefresh={live.reload} tintColor={board.quiet} />
        }
      >
        <View style={{ backgroundColor: board.ground, paddingTop: insets.top + 12, paddingBottom: 32 }}>
          {/* The board's green runs on above the screen, behind the pull-to-refresh spinner. */}
          <View style={{ position: "absolute", top: -600, left: 0, right: 0, height: 600, backgroundColor: board.ground }} />
          <View style={readable} className="px-margin">
            <View className="flex-row items-baseline justify-between">
              <Text style={{ color: board.ink, fontFamily: display.bold, fontSize: 17, letterSpacing: 3 }}>WARROOM</Text>
              <Text style={{ color: board.quiet, fontSize: 13 }}>
                {live.updatedAt ? `4-hour desk, read at ${clock(live.updatedAt)}` : "4-hour desk"}
              </Text>
            </View>
            {stale ? (
              <View className="mt-group">
                <Text style={{ color: board.ink, fontSize: 17, lineHeight: 22 }}>
                  Live prices could not be loaded. The tested record below is still complete.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={live.reload}
                  className="mt-inset items-center justify-center rounded-control active:opacity-70"
                  style={{ backgroundColor: board.lamp, minHeight: 48 }}
                >
                  <Text style={{ color: board.ground, fontSize: 17, fontWeight: "600" }}>Try again</Text>
                </Pressable>
              </View>
            ) : (
              <View className="mt-group gap-group">
                {COINS.map((coin) => (
                  <BoardLine key={coin} coin={coin} desk={live.desks?.[coin] ?? null} />
                ))}
              </View>
            )}
          </View>
        </View>

        <View className="bg-background pt-group">
          <View style={readable} className="px-margin">
            <Text className="text-[28px] font-bold text-foreground" style={{ lineHeight: 34 }}>
              The record
            </Text>
            <Text className="mt-inline text-[15px] text-muted-foreground">
              Every trade the rule would have taken from June to November 2026. One mark per trade, losses in red.
            </Text>

            {COINS.map((coin) => {
              const record = recordFor(coin);
              return (
                <Link key={coin} href={{ pathname: "/coin/[coin]", params: { coin } }} asChild>
                  <Pressable accessibilityRole="link" className="mt-group active:opacity-70">
                    <View className="flex-row items-center justify-between" style={{ minHeight: 44 }}>
                      <Text className="text-[22px] font-semibold text-foreground">{NAMES[coin]}</Text>
                      <View className="flex-row items-center gap-inline">
                        <Text className="text-[15px] text-muted-foreground">{record.trades.length} trades</Text>
                        <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={colors.mutedForeground} />
                      </View>
                    </View>
                    <Tally trades={record.trades} className="mb-item" />
                    <PeriodFigures record={record} />
                  </Pressable>
                </Link>
              );
            })}

            <Link href="/rules" asChild>
              <Pressable
                accessibilityRole="link"
                className="mt-group flex-row items-center justify-between rounded-control bg-card px-inset active:opacity-70"
                style={{ minHeight: 56 }}
              >
                <Text className="flex-1 text-[17px] text-foreground">How the rule trades, and its risks</Text>
                <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={colors.mutedForeground} />
              </Pressable>
            </Link>

            <Text className="mt-group text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
              Research only. This app places no orders, past results do not promise future ones, and nothing here is
              financial advice.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
