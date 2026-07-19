/**
 * "Mitti (مٹی)" design system — see docs/DESIGN_SPEC.md.
 * Single source of truth for every color, radius, spacing and shadow.
 * Nothing here may resemble the old web design (royal blue/gold).
 */

export const palette = {
  light: {
    bg: '#FAF6F1',
    surface: '#FFFFFF',
    surfaceAlt: '#F3EAE0',
    textPrimary: '#2E241C',
    textSecondary: '#6E5F52',
    primary: '#A84B2A',
    onPrimary: '#FFFFFF',
    primaryPressed: '#8F3F23',
    primarySoft: '#F6E3D7',
    onPrimarySoft: '#8A3A1F',
    accent: '#5F6F3A',
    success: '#2E6B44',
    warning: '#8A5A00',
    danger: '#B23B2E',
    onDanger: '#FFFFFF',
    border: '#E7DCCF',
    disabledBg: '#E9DFD4',
    disabledText: '#A99C8E',
  },
  dark: {
    bg: '#201915',
    surface: '#2A211B',
    surfaceAlt: '#362B23',
    textPrimary: '#F5EDE4',
    textSecondary: '#C3B5A6',
    primary: '#E58B66',
    onPrimary: '#2B1209',
    primaryPressed: '#D77A52',
    primarySoft: '#45291C',
    onPrimarySoft: '#F0B79E',
    accent: '#B5C077',
    success: '#82C193',
    warning: '#E5A94E',
    danger: '#EF8A7C',
    onDanger: '#2B0B07',
    border: '#3E332A',
    disabledBg: '#362B23',
    disabledText: '#7E7267',
  },
} as const;

export type ThemeColors = typeof palette.light;
export type ThemeName = keyof typeof palette;

/** Status-chip pairs (fg on bg) — never white text on saturated fills. */
export const statusChipColors = {
  light: {
    pending: { fg: '#7A5010', bg: '#F9EBD3' },
    quote: { fg: '#8A3A1F', bg: '#F6E3D7' },
    inProgress: { fg: '#4C5A2B', bg: '#E8EDDA' },
    completed: { fg: '#24603C', bg: '#DFF0E2' },
    cancelled: { fg: '#6E5F52', bg: '#EFE9E1' },
  },
  dark: {
    pending: { fg: '#F0CE8A', bg: '#4A3A1C' },
    quote: { fg: '#F0B79E', bg: '#45291C' },
    inProgress: { fg: '#CBD79A', bg: '#38402A' },
    completed: { fg: '#A5D8B2', bg: '#27402E' },
    cancelled: { fg: '#C3B5A6', bg: '#3E332A' },
  },
} as const;

export type StatusChipKind = keyof typeof statusChipColors.light;

/** Category icon-tile tints — low-literacy users scan by color. */
export const categoryTints = {
  light: [
    { bg: '#F6E3D7', fg: '#A84B2A' }, // plumbing / terracotta
    { bg: '#F9EBD3', fg: '#8A5A00' }, // electric / amber
    { bg: '#E8EDDA', fg: '#5F6F3A' }, // cleaning / olive
    { bg: '#EFE4D6', fg: '#7A5230' }, // carpentry / walnut
    { bg: '#EAE6F2', fg: '#5A4E7A' }, // errands / slate violet
    { bg: '#FBE7E3', fg: '#B23B2E' }, // paint / brick
  ],
  dark: [
    { bg: '#45291C', fg: '#F0B79E' },
    { bg: '#4A3A1C', fg: '#F0CE8A' },
    { bg: '#38402A', fg: '#CBD79A' },
    { bg: '#3E3227', fg: '#D9B896' },
    { bg: '#37324A', fg: '#BFB5DE' },
    { bg: '#4A2622', fg: '#F2A99E' },
  ],
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

/** 4px base scale: 4/8/12/16/20/24/32/40. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  gutter: 20,
  xl: 24,
  xxl: 32,
  section: 28,
  xxxl: 40,
} as const;

export const touchTarget = 48;

/** Border-plus-whisper elevation (light only — dark stays flat). */
export const shadows = {
  card: {
    shadowColor: '#4A2E1C',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 10,
    elevation: 1,
  },
  lift: {
    shadowColor: '#4A2E1C',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 4,
  },
} as const;

/** Font family names as registered by expo-font (Google Fonts packages). */
export const fontFamilies = {
  latin: {
    regular: 'NunitoSans_400Regular',
    medium: 'NunitoSans_500Medium',
    semiBold: 'NunitoSans_600SemiBold',
    bold: 'NunitoSans_700Bold',
    extraBold: 'NunitoSans_800ExtraBold',
  },
  urdu: {
    regular: 'NotoNaskhArabic_400Regular',
    medium: 'NotoNaskhArabic_500Medium',
    semiBold: 'NotoNaskhArabic_600SemiBold',
    bold: 'NotoNaskhArabic_700Bold',
  },
} as const;

type TypeStyle = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
};

/**
 * Per-script type scale — Naskh needs ~1.75 line-height, a +1px size bump on
 * body, and one weight step lighter than Latin at ≤17px (renders heavier).
 * 13px is the ABSOLUTE floor for Urdu anywhere in the app.
 */
export const typeScale: Record<
  'display' | 'title' | 'subtitle' | 'body' | 'caption' | 'micro',
  { latin: TypeStyle; urdu: TypeStyle }
> = {
  display: {
    latin: { fontFamily: fontFamilies.latin.extraBold, fontSize: 28, lineHeight: 34 },
    urdu: { fontFamily: fontFamilies.urdu.bold, fontSize: 28, lineHeight: 46 },
  },
  title: {
    latin: { fontFamily: fontFamilies.latin.bold, fontSize: 22, lineHeight: 28 },
    urdu: { fontFamily: fontFamilies.urdu.bold, fontSize: 22, lineHeight: 38 },
  },
  subtitle: {
    latin: { fontFamily: fontFamilies.latin.bold, fontSize: 17, lineHeight: 24 },
    urdu: { fontFamily: fontFamilies.urdu.semiBold, fontSize: 17, lineHeight: 30 },
  },
  body: {
    latin: { fontFamily: fontFamilies.latin.regular, fontSize: 15, lineHeight: 22 },
    urdu: { fontFamily: fontFamilies.urdu.regular, fontSize: 16, lineHeight: 28 },
  },
  caption: {
    latin: { fontFamily: fontFamilies.latin.semiBold, fontSize: 13, lineHeight: 18 },
    urdu: { fontFamily: fontFamilies.urdu.medium, fontSize: 13, lineHeight: 24 },
  },
  micro: {
    latin: { fontFamily: fontFamilies.latin.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.5 },
    urdu: { fontFamily: fontFamilies.urdu.semiBold, fontSize: 13, lineHeight: 20 },
  },
};

export type TypeVariant = keyof typeof typeScale;
