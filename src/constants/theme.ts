/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#172033',
    background: '#FFFDF8',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#FFEDD5',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    primary: '#F97316',
    primarySoft: '#FFEDD5',
    primaryDeep: '#9A3412',
    success: '#16A34A',
    successSoft: '#DCFCE7',
    successDeep: '#15803D',
    warning: '#F59E0B',
    danger: '#DC2626',
    dangerSoft: '#FEF2F2',
    column: '#FFF7ED',
    columnBorder: '#FED7AA',
    completedBorder: '#86EFAC',
    white: '#FFFFFF',
  },
  dark: {
    text: '#FFF7ED',
    background: '#17110D',
    backgroundElement: '#241B15',
    backgroundSelected: '#43260F',
    textSecondary: '#D6C4B5',
    border: '#4B3528',
    primary: '#FB923C',
    primarySoft: '#43260F',
    primaryDeep: '#FFEDD5',
    success: '#4ADE80',
    successSoft: '#12351F',
    successDeep: '#BBF7D0',
    warning: '#FBBF24',
    danger: '#F87171',
    dangerSoft: '#3B1717',
    column: '#201711',
    columnBorder: '#5E3B22',
    completedBorder: '#166534',
    white: '#FFFFFF',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const AppTheme = {
  radius: {
    sm: 4,
    md: 6,
    lg: 8,
    xl: 8,
    pill: 999,
  },
  shadow: {
    sm: '0 2px 8px rgba(23, 32, 51, 0.06)',
    md: '0 6px 18px rgba(23, 32, 51, 0.09)',
  },
} as const;

export const BoardAccents = {
  pending: Colors.light.primary,
  ongoing: Colors.light.successDeep,
  done: Colors.light.success,
} as const;

export const PriorityColors = {
  low: Colors.light.success,
  medium: Colors.light.primary,
  high: Colors.light.danger,
} as const;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
