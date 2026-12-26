# AGENTS

- The mobile app lives in `expo/` (Expo Router, NativeWind); there is no web app or backend. Why: the request is a phone-only research tool.
- Strategy logic (indicators, trade simulation, statistics) stays in `expo/lib/strategy.ts` as pure TypeScript with no React Native imports, covered by `expo/lib/strategy.test.ts` (`bun test` from `expo/`). Why: the same code produces the tested record and the live status, so one test guards both.
- The tested record is computed on the phone from the bundled 4-hour candles in `expo/lib/data/candles.json`, never hard-coded figures. Why: displayed numbers cannot drift from the rule.
- Live prices come from Binance's public market-data endpoint, read-only, with no API key. Why: research only, no account access.
