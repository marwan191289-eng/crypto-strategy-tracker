import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f5f6f5",
    foreground: "#111613",
    card: "#ffffff",
    cardForeground: "#111613",
    primary: "#1e5c44",
    primaryForeground: "#ffffff",
    secondary: "#e5e8e5",
    secondaryForeground: "#111613",
    muted: "#e5e8e5",
    mutedForeground: "#565e59",
    destructive: "#be261c",
    destructiveForeground: "#ffffff",
    border: "#dde0dd",
    input: "#e5e8e5",
  },
  dark: {
    background: "#0b0f0d",
    foreground: "#ecf0ec",
    card: "#161c19",
    cardForeground: "#ecf0ec",
    primary: "#68be94",
    primaryForeground: "#06140d",
    secondary: "#212925",
    secondaryForeground: "#ecf0ec",
    muted: "#212925",
    mutedForeground: "#9aa49d",
    destructive: "#ff685c",
    destructiveForeground: "#1a0503",
    border: "#28312c",
    input: "#212925",
  },
} as const;

// The status board keeps its baize green and amber lamp in both appearances.
export const board = { ground: "#153a2c", ink: "#f2f5ef", quiet: "#a9bdb0", lamp: "#f2b64c", fill: "#24503e" } as const;

// The app's lettering: stencilled, condensed figures and status words.
export const display = { bold: "BarlowCondensed_700Bold", semibold: "BarlowCondensed_600SemiBold" } as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
