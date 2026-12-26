// The app's three languages. Every word a person reads comes from here; Arabic also turns the layout right to left.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { TextStyle, ViewStyle } from "react-native";

export type Lang = "en" | "ar" | "tr";
export const LANGUAGES: { value: Lang; label: string }[] = [
  { value: "en", label: "English" },
  { value: "ar", label: "العربية" },
  { value: "tr", label: "Türkçe" },
];

const en = {
  desk: "4-hour desk",
  deskReadAt: "4-hour desk, read at {time}",
  standBy: "STAND BY",
  goLong: "GO LONG",
  goShort: "GO SHORT",
  inLong: "IN LONG",
  inShort: "IN SHORT",
  waitingUp: "Uptrend. Buys a dip when the gauge closes under {low}, now {gauge}.",
  waitingDown: "Downtrend. Sells a bounce when the gauge closes over {high}, now {gauge}.",
  tradeLevels: "Entry {entry}, target {target}, stop {stop}",
  pricesFailed: "Live prices could not be loaded. The tested record below is still complete.",
  tryAgain: "Try again",
  record: "The record",
  recordIntro: "Every trade the rule would have taken from 2022 to November 2026. One mark per trade, losses in red.",
  bitcoin: "Bitcoin",
  ethereum: "Ethereum",
  tradeCount: "{n} trades",
  periodFirst: "Chosen on 2022–2025",
  periodLater: "Checked on 2026",
  wonUnit: "% won",
  periodCaption: "{wins} of {n} trades, {net} after fees",
  tallyLabel: "{wins} winning trades and {losses} losing trades, in order",
  rulesLink: "How the rule trades, and its risks",
  language: "Language",
  disclaimerLong:
    "Research only. This app places no orders, past results do not promise future ones, and nothing here is financial advice.",
  disclaimer: "Research only. This app places no orders and nothing here is financial advice.",
  coinTitle: "{coin} record",
  yearByYear: "Year by year",
  coinSummary: "A typical win is {avg}. The worst trade lost {worst}, and the deepest slide from a high was {drawdown}.",
  tradesNewest: "Trades, newest first",
  longFrom: "Long from {price}",
  shortFrom: "Short from {price}",
  reasonTarget: "reached its target",
  reasonStop: "hit its stop",
  reasonTime: "closed after {days} days",
  comma: ",",
  rulesTitle: "The rule",
  howItTrades: "How it trades",
  step1:
    "Every 4 hours, when a candle closes, read the trend: price above its {trend}-candle average is an uptrend, below it is a downtrend.",
  step2:
    "In an uptrend, buy when the {n}-candle RSI closes under {low}: a very sharp dip. In a downtrend, sell short when it closes over {high}: a very sharp bounce.",
  step3: "Enter at the open of the next candle. One trade per coin at a time.",
  step4: "Take profit at {k} times the average 4-hour range (ATR {n}).",
  step5:
    "If the target is not reached, close after {bars} candles, which is {days} days. A far stop at {stop} times that range is the last line of defence.",
  beforeTrusting: "What to know before trusting it",
  risk1:
    "The wins are small and the losses are large: the worst trade cost about {n} typical wins. The high win rate depends on that trade-off.",
  risk2:
    "The rule was chosen on 2022 to 2025 and then checked on 2026, which it had not seen. It ended every year ahead on both coins, {total} trades in all.",
  risk3:
    "It is still the best of about 16,000 variations tested with hindsight. A market unlike 2022 to 2026 can break it.",
  risk4:
    "Results count a {fee}% fee per side and slippage on market fills. With double that fee every year still ended ahead, with less profit.",
  risk5:
    "The earlier version of this rule looked good on six months but lost money in 2024 and 2025 when tested on five years, so it was replaced.",
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

export type Dict = typeof en;

const ar: Dict = {
  desk: "لوحة 4 ساعات",
  deskReadAt: "لوحة 4 ساعات، قراءة {time}",
  standBy: "انتظار",
  goLong: "اشترِ الآن",
  goShort: "بِع الآن",
  inLong: "صفقة شراء مفتوحة",
  inShort: "صفقة بيع مفتوحة",
  waitingUp: "اتجاه صاعد. يشتري عند هبوط حاد حين يغلق المؤشر تحت {low}، وهو الآن {gauge}.",
  waitingDown: "اتجاه هابط. يبيع عند ارتداد حاد حين يغلق المؤشر فوق {high}، وهو الآن {gauge}.",
  tradeLevels: "الدخول {entry}، الهدف {target}، الوقف {stop}",
  pricesFailed: "تعذّر تحميل الأسعار الحية. السجل المختبَر أدناه ما زال كاملًا.",
  tryAgain: "حاول مجددًا",
  record: "السجل",
  recordIntro: "كل صفقة كانت القاعدة ستدخلها من 2022 حتى نوفمبر 2026. علامة لكل صفقة، والخسائر بالأحمر.",
  bitcoin: "بيتكوين",
  ethereum: "إيثريوم",
  tradeCount: "{n} صفقة",
  periodFirst: "اختيرت على 2022–2025",
  periodLater: "اختُبرت على 2026",
  wonUnit: "% رابحة",
  periodCaption: "{wins} من {n} صفقة، {net} بعد الرسوم",
  tallyLabel: "{wins} صفقة رابحة و{losses} صفقة خاسرة، بالترتيب",
  rulesLink: "كيف تتداول القاعدة وما مخاطرها",
  language: "اللغة",
  disclaimerLong:
    "للبحث فقط. هذا التطبيق لا ينفّذ أي أوامر، والنتائج السابقة لا تضمن النتائج القادمة، ولا شيء هنا يُعدّ نصيحة مالية.",
  disclaimer: "للبحث فقط. هذا التطبيق لا ينفّذ أي أوامر ولا شيء هنا يُعدّ نصيحة مالية.",
  coinTitle: "سجل {coin}",
  yearByYear: "سنة بسنة",
  coinSummary: "الربح المعتاد {avg}. أسوأ صفقة خسرت {worst}، وأعمق تراجع عن القمة بلغ {drawdown}.",
  tradesNewest: "الصفقات، الأحدث أولًا",
  longFrom: "شراء من {price}",
  shortFrom: "بيع من {price}",
  reasonTarget: "بلغت هدفها",
  reasonStop: "ضربت الوقف",
  reasonTime: "أُغلقت بعد {days} أيام",
  comma: "،",
  rulesTitle: "القاعدة",
  howItTrades: "كيف تتداول",
  step1:
    "كل 4 ساعات، عند إغلاق الشمعة، اقرأ الاتجاه: السعر فوق متوسط {trend} شمعة اتجاه صاعد، وتحته اتجاه هابط.",
  step2:
    "في الاتجاه الصاعد، اشترِ حين يغلق مؤشر RSI لـ{n} شمعة تحت {low}: هبوط حاد جدًا. وفي الاتجاه الهابط، بِع على المكشوف حين يغلق فوق {high}: ارتداد حاد جدًا.",
  step3: "ادخل عند افتتاح الشمعة التالية. صفقة واحدة لكل عملة في الوقت نفسه.",
  step4: "اجنِ الربح عند {k} من متوسط مدى 4 ساعات (ATR {n}).",
  step5:
    "إن لم يتحقق الهدف، أغلق بعد {bars} شمعة، أي {days} أيام. ووقف بعيد عند {stop} أضعاف ذلك المدى هو خط الدفاع الأخير.",
  beforeTrusting: "ما يجب معرفته قبل الوثوق بها",
  risk1:
    "الأرباح صغيرة والخسائر كبيرة: أسوأ صفقة كلّفت نحو {n} ربحًا معتادًا. نسبة الفوز العالية قائمة على هذه المقايضة.",
  risk2:
    "اختيرت القاعدة على بيانات 2022 حتى 2025 ثم اختُبرت على 2026 التي لم ترها. أنهت كل سنة رابحة على العملتين، بمجموع {total} صفقة.",
  risk3: "مع ذلك فهي الأفضل من بين نحو 16,000 صيغة جُرّبت بأثر رجعي. وسوق لا يشبه 2022–2026 قد يُفشلها.",
  risk4:
    "النتائج تحسب رسمًا {fee}% لكل طرف وانزلاقًا عند التنفيذ بسعر السوق. وبضعف هذا الرسم بقيت كل سنة رابحة لكن بربح أقل.",
  risk5:
    "النسخة السابقة من القاعدة بدت جيدة على ستة أشهر لكنها خسرت في 2024 و2025 عند اختبارها على خمس سنوات، فاستُبدلت.",
  months: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};

const tr: Dict = {
  desk: "4 saatlik pano",
  deskReadAt: "4 saatlik pano, okuma {time}",
  standBy: "BEKLE",
  goLong: "LONG AÇ",
  goShort: "SHORT AÇ",
  inLong: "LONG AÇIK",
  inShort: "SHORT AÇIK",
  waitingUp: "Yükseliş trendi. Gösterge {low} altında kapanınca düşüşten alır, şu an {gauge}.",
  waitingDown: "Düşüş trendi. Gösterge {high} üstünde kapanınca tepkiden satar, şu an {gauge}.",
  tradeLevels: "Giriş {entry}, hedef {target}, stop {stop}",
  pricesFailed: "Canlı fiyatlar yüklenemedi. Aşağıdaki test kaydı yine de eksiksiz.",
  tryAgain: "Tekrar dene",
  record: "Kayıt",
  recordIntro: "Kuralın 2022'den Kasım 2026'ya kadar açacağı her işlem. Her işlem bir çizgi, zararlar kırmızı.",
  bitcoin: "Bitcoin",
  ethereum: "Ethereum",
  tradeCount: "{n} işlem",
  periodFirst: "2022–2025'te seçildi",
  periodLater: "2026'da sınandı",
  wonUnit: "% kazanan",
  periodCaption: "{wins}/{n} işlem, masraflar sonrası {net}",
  tallyLabel: "{wins} kazanan ve {losses} kaybeden işlem, sırasıyla",
  rulesLink: "Kural nasıl işlem yapar ve riskleri",
  language: "Dil",
  disclaimerLong:
    "Yalnızca araştırma içindir. Bu uygulama emir vermez, geçmiş sonuçlar gelecek sonuçları garanti etmez ve buradaki hiçbir şey yatırım tavsiyesi değildir.",
  disclaimer: "Yalnızca araştırma içindir. Bu uygulama emir vermez ve buradaki hiçbir şey yatırım tavsiyesi değildir.",
  coinTitle: "{coin} kaydı",
  yearByYear: "Yıl yıl",
  coinSummary: "Tipik kazanç {avg}. En kötü işlem {worst} kaybetti, zirveden en derin geri çekilme {drawdown} oldu.",
  tradesNewest: "İşlemler, en yeni önce",
  longFrom: "{price} seviyesinden long",
  shortFrom: "{price} seviyesinden short",
  reasonTarget: "hedefe ulaştı",
  reasonStop: "stop oldu",
  reasonTime: "{days} gün sonra kapandı",
  comma: ",",
  rulesTitle: "Kural",
  howItTrades: "Nasıl işlem yapar",
  step1:
    "Her 4 saatte bir, mum kapanınca trende bak: fiyat {trend} mumluk ortalamanın üstündeyse yükseliş, altındaysa düşüş trendi.",
  step2:
    "Yükseliş trendinde, {n} mumluk RSI {low} altında kapanınca al: çok sert bir düşüş. Düşüş trendinde, {high} üstünde kapanınca açığa sat: çok sert bir tepki.",
  step3: "Bir sonraki mumun açılışında gir. Her coin için aynı anda tek işlem.",
  step4: "Ortalama 4 saatlik aralığın (ATR {n}) {k} katında kâr al.",
  step5:
    "Hedefe ulaşılmazsa {bars} mum, yani {days} gün sonra kapat. Bu aralığın {stop} katındaki uzak stop son savunma hattıdır.",
  beforeTrusting: "Güvenmeden önce bilmen gerekenler",
  risk1:
    "Kazançlar küçük, kayıplar büyük: en kötü işlem yaklaşık {n} tipik kazanca mal oldu. Yüksek kazanma oranı bu takasa dayanır.",
  risk2:
    "Kural 2022–2025 verisiyle seçildi, sonra görmediği 2026'da sınandı. Her iki coinde de her yılı kârda kapattı; toplam {total} işlem.",
  risk3:
    "Yine de geriye dönük denenen yaklaşık 16.000 varyasyonun en iyisi. 2022–2026'ya benzemeyen bir piyasa onu bozabilir.",
  risk4:
    "Sonuçlar işlem başına %{fee} komisyon ve piyasa emirlerinde kaymayı içerir. Komisyon iki katına çıksa da her yıl kârda kapandı, ama daha az kârla.",
  risk5:
    "Kuralın önceki sürümü altı ayda iyi göründü ama beş yıllık testte 2024 ve 2025'te para kaybetti; bu yüzden değiştirildi.",
  months: ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"],
};

const dictionaries: Record<Lang, Dict> = { en, ar, tr };
const STORAGE_KEY = "warroom.language";

/** Fills `{name}` slots in a sentence. */
export function fill(sentence: string, values: Record<string, string | number>): string {
  return sentence.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

function isLang(value: unknown): value is Lang {
  return value === "en" || value === "ar" || value === "tr";
}

/** The phone's own language when it is one of ours, otherwise English. */
function deviceLanguage(): Lang {
  try {
    const code = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2).toLowerCase();
    return isLang(code) ? code : "en";
  } catch {
    return "en";
  }
}

interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dict;
  rtl: boolean;
  /** Layout direction for a screen's content. */
  dir: ViewStyle;
  /** Alignment for a block of text. */
  text: TextStyle;
}

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(deviceLanguage);

  useEffect(() => {
    void AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (isLang(saved)) setLangState(saved);
      })
      .catch(() => undefined);
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    void AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
  }, []);

  const value = useMemo<I18n>(() => {
    const rtl = lang === "ar";
    return {
      lang,
      setLang,
      t: dictionaries[lang],
      rtl,
      dir: { direction: rtl ? "rtl" : "ltr" },
      text: rtl ? { textAlign: "right", writingDirection: "rtl" } : { textAlign: "left", writingDirection: "ltr" },
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n needs I18nProvider");
  return value;
}
