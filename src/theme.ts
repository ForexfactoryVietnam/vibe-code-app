// Brand tokens from frogvu-workspace/xauusd-trading/brand/BRAND.md
import { useColorScheme } from 'react-native';

const light = {
  bg: '#F3F8F4',
  card: '#FFFFFF',
  ink: '#0F1F18',
  muted: '#55705F',
  line: '#D6E6DC',
  jade: '#157A55',
  jadeDeep: '#0E3B2D',
  jadeSoft: '#DDF1E6',
  gold: '#F0BC4A',
  goldInk: '#8A5A00',
  bull: '#127A3E',
  bear: '#C2362B',
};

const dark: typeof light = {
  bg: '#09261D',
  card: '#0E3B2D',
  ink: '#F3F6F2',
  muted: '#A3C4B2',
  line: '#1E5141',
  jade: '#3FBF8A',
  jadeDeep: '#061A14',
  jadeSoft: '#14513D',
  gold: '#F0BC4A',
  goldInk: '#F0BC4A',
  bull: '#4CD08A',
  bear: '#FF7A6E',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const radius = { md: 16, lg: 22 };

/** Bóng đổ mềm một mức (BRAND: shadow-lift). */
export const shadow = {
  shadowColor: '#0E3B2D',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;
export const mono = { fontVariant: ['tabular-nums' as const] };
