import { Platform, StyleSheet, ViewStyle } from 'react-native';
import { ReadingFontKey } from './types';

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  mode: ThemeMode;
  bg: string;
  fg: string;
  surf: string;
  raised: string;
  fill: string;
  line: string;
  line2: string;
  t2: string;
  t3: string;
  red: string;
  onred: string;
  chorus: string;
  tint: string;
  hl: string;
  navbg: string;
  sheetbg: string;
  shadowColor: string;
}

export const LIGHT_THEME: ThemeColors = {
  mode: 'light',
  bg: '#F5F5F7',
  fg: '#1C1C1E',
  surf: '#FFFFFF',
  raised: '#ECECEF',
  fill: 'rgba(120,120,128,0.14)',
  line: 'rgba(60,60,67,0.14)',
  line2: 'rgba(60,60,67,0.20)',
  t2: 'rgba(60,60,67,0.66)',
  t3: 'rgba(60,60,67,0.36)',
  red: '#D70015',
  onred: '#FFFFFF',
  chorus: '#3B78A8',
  tint: 'rgba(215,0,21,0.10)',
  hl: 'rgba(215,0,21,0.13)',
  navbg: 'rgba(255,255,255,0.82)',
  sheetbg: 'rgba(245,245,247,0.96)',
  shadowColor: '#000000',
};

export const DARK_THEME: ThemeColors = {
  mode: 'dark',
  bg: '#151517',
  fg: '#E9E7E4',
  surf: '#202023',
  raised: '#2A2A2E',
  fill: 'rgba(255,255,255,0.09)',
  line: 'rgba(255,255,255,0.08)',
  line2: 'rgba(255,255,255,0.13)',
  t2: 'rgba(233,231,228,0.60)',
  t3: 'rgba(233,231,228,0.32)',
  red: '#FF7A6E',
  onred: '#2A0F0C',
  chorus: '#7AB8E8',
  tint: 'rgba(255,122,110,0.15)',
  hl: 'rgba(255,122,110,0.24)',
  navbg: 'rgba(38,38,42,0.85)',
  sheetbg: 'rgba(30,30,33,0.96)',
  shadowColor: '#000000',
};

export const HLS = [
  'rgba(255,204,0,0.42)',
  'rgba(52,199,89,0.34)',
  'rgba(10,132,255,0.30)',
  'rgba(255,69,58,0.30)',
  'rgba(175,82,222,0.32)',
];

export const SW = ['#FFCC00', '#34C759', '#0A84FF', '#FF453A', '#AF52DE'];

export const FONTS = {
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemi: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
  serif: 'Literata_400Regular',
  serifMedium: 'Literata_500Medium',
  serifBold: 'Literata_700Bold',
  tamilSans: 'NotoSansTamil_400Regular',
  tamilSerif: 'NotoSerifTamil_400Regular',
  instrumentSerif: 'InstrumentSerif_400Regular',
  instrumentSerifItalic: 'InstrumentSerif_400Regular_Italic',
  hedvigSerif: 'HedvigLettersSerif_400Regular',
  newsreader: 'Newsreader_400Regular',
  sourceSerif4: 'SourceSerif4_400Regular',
  gambarino: 'Gambarino_400Regular',
  anekTamil: 'AnekTamil_500Medium',
};

export const READING_FONTS: { key: ReadingFontKey; label: string; family: string }[] = [
  { key: 'literata', label: 'Literata', family: FONTS.serif },
  { key: 'hedvig', label: 'Hedvig Letters Serif', family: FONTS.hedvigSerif },
  { key: 'newsreader', label: 'Newsreader', family: FONTS.newsreader },
  { key: 'sourceSerif4', label: 'Source Serif 4', family: FONTS.sourceSerif4 },
  { key: 'gambarino', label: 'Gambarino', family: FONTS.gambarino },
  { key: 'inter', label: 'Inter', family: FONTS.sans },
  { key: 'notoSerif', label: 'Noto Serif Tamil', family: FONTS.tamilSerif },
  { key: 'notoSans', label: 'Noto Sans Tamil', family: FONTS.tamilSans },
  { key: 'anek', label: 'Anek Tamil', family: FONTS.anekTamil },
];

export function getReadingFontFamily(key: ReadingFontKey): string {
  return READING_FONTS.find((f) => f.key === key)?.family ?? FONTS.hedvigSerif;
}

export function getCardSurface(colors: ThemeColors): ViewStyle {
  const isDark = colors.mode === 'dark';
  return {
    backgroundColor: colors.surf,
    borderWidth: isDark ? StyleSheet.hairlineWidth : 0,
    borderColor: isDark ? colors.line : 'transparent',
    ...(Platform.OS === 'ios'
      ? isDark
        ? {}
        : {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.045,
            shadowRadius: 6,
          }
      : {
          elevation: isDark ? 0 : 1,
        }),
  };
}
