import { Link } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { PeriodFigures } from "@/components/PeriodFigures";
import { Tally } from "@/components/Tally";
import { DisplayText } from "@/components/ui/DisplayText";
import { clock, price } from "@/lib/format";
import { type Dict, fill, LANGUAGES, useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { type Desk, useLiveDesks } from "@/lib/live";
import { COINS, type Coin, recordFor } from "@/lib/record";
import { RULES } from "@/lib/strategy";
import { symbolProps } from "@/lib/symbols";
import { board, display, useThemeColors } from "@/lib/theme";

function coinName(coin: Coin, t: Dict): string {
  return coin === "BTC" ? t.bitcoin : t.ethereum;
}

function statusWord(desk: Desk, t: Dict): string {
  if (desk.status === "waiting") return t.standBy;
  if (desk.status === "signal") return desk.side === "long" ? t.goLong : t.goShort;
  return desk.side === "long" ? t.inLong : t.inShort;
}

function statusDetail(desk: Desk, t: Dict): string {
  if (desk.status === "waiting") {
    const gauge = Math.round(desk.gauge);
    return desk.trendUp
      ? fill(t.waitingUp, { low: RULES.rsiLow, gauge })
      : fill(t.waitingDown, { high: RULES.rsiHigh, gauge });
  }
  return fill(t.tradeLevels, {
    entry: price(desk.entry ?? 0),
    target: price(desk.target ?? 0),
    stop: price(desk.stop ?? 0),
  });
}

function BoardLine({ coin, desk }: { coin: Coin; desk: Desk | null }) {
  const { t, rtl, text } = useI18n();
  const active = desk !== null && desk.status !== "waiting";
  return (
    <View
      accessible
      accessibilityLabel={desk ? `${coinName(coin, t)}: ${statusWord(desk, t)}. ${statusDetail(desk, t)}` : coinName(coin, t)}
    >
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
            size={rtl ? 52 : 64}
            // Arabic is set in the system face with no tracking, so its letters stay joined.
            family={rtl ? undefined : display.bold}
            letterSpacing={rtl ? 0 : 1}
            align={rtl ? "right" : "left"}
            fit
            style={{ color: active ? board.lamp : board.ink, lineHeight: 74 }}
          >
            {statusWord(desk, t)}
          </DisplayText>
          <Text style={[{ color: board.ink, fontSize: 15, lineHeight: 20 }, text]}>{statusDetail(desk, t)}</Text>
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
  const { t, lang, setLang, rtl, dir, text } = useI18n();
  const stale = live.failed && live.desks === null;
  const chevron = symbolProps(rtl ? "chevron.left" : "chevron.right");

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
          <View style={[readable, dir]} className="px-margin">
            <View className="flex-row items-baseline justify-between">
              <Text style={{ color: board.ink, fontFamily: display.bold, fontSize: 17, letterSpacing: 3 }}>WARROOM</Text>
              <Text style={{ color: board.quiet, fontSize: 13 }}>
                {live.updatedAt ? fill(t.deskReadAt, { time: clock(live.updatedAt) }) : t.desk}
              </Text>
            </View>
            {stale ? (
              <View className="mt-group">
                <Text style={[{ color: board.ink, fontSize: 17, lineHeight: 22 }, text]}>{t.pricesFailed}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={live.reload}
                  className="mt-inset items-center justify-center rounded-control active:opacity-70"
                  style={{ backgroundColor: board.lamp, minHeight: 48 }}
                >
                  <Text style={{ color: board.ground, fontSize: 17, fontWeight: "600" }}>{t.tryAgain}</Text>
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
          <View style={[readable, dir]} className="px-margin">
            <Text className="text-[28px] font-bold text-foreground" style={[{ lineHeight: 36 }, text]}>
              {t.record}
            </Text>
            <Text className="mt-inline text-[15px] text-muted-foreground" style={text}>
              {t.recordIntro}
            </Text>

            {COINS.map((coin) => {
              const record = recordFor(coin);
              return (
                <Link key={coin} href={{ pathname: "/coin/[coin]", params: { coin } }} asChild>
                  <Pressable accessibilityRole="link" className="mt-group active:opacity-70">
                    <View className="flex-row items-center justify-between" style={{ minHeight: 44 }}>
                      <Text className="text-[22px] font-semibold text-foreground">{coinName(coin, t)}</Text>
                      <View className="flex-row items-center gap-inline">
                        <Text className="text-[15px] text-muted-foreground">
                          {fill(t.tradeCount, { n: record.trades.length })}
                        </Text>
                        <SymbolView {...chevron} size={14} tintColor={colors.mutedForeground} />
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
                <Text className="flex-1 text-[17px] text-foreground" style={text}>
                  {t.rulesLink}
                </Text>
                <SymbolView {...chevron} size={14} tintColor={colors.mutedForeground} />
              </Pressable>
            </Link>

            <Text className="mb-stack mt-group text-[13px] text-muted-foreground" style={text}>
              {t.language}
            </Text>
            {/* The language names keep one order in every language. */}
            <View style={{ direction: "ltr" }}>
              <SegmentedControl options={LANGUAGES} value={lang} onChange={setLang} />
            </View>

            <Text className="mt-group text-[13px] text-muted-foreground" style={[{ lineHeight: 18 }, text]}>
              {t.disclaimerLong}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
