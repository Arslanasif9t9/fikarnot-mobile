/**
 * "Sabz (سبز)" design system — see docs/DESIGN_SPEC.md.
 * Single source of truth for every color, radius, spacing and shadow.
 *
 * White canvas + a single green accent lifted from the FikarNot logo's tick
 * (#0E7A46). The logo's gold is kept as a sparing highlight (stars, badges)
 * and never as a surface. The web app's royal blue is deliberately absent.
 *
 * Only `light` ships today — useTheme() is pinned to it. The dark ramp is
 * kept in sync so the theme switcher can be turned on later without a
 * redesign; see useThemeName().
 */

export const palette = {
  light: {
    bg: '#FFFFFF',
    surface: '#FFFFFF',
    surfaceAlt: '#F1F7F4',
    textPrimary: '#12211A',
    textSecondary: '#5C6B63',
    primary: '#0E7A46',
    onPrimary: '#FFFFFF',
    primaryPressed: '#0A5F36',
    primarySoft: '#E4F3EA',
    onPrimarySoft: '#0A5F36',
    accent: '#C98A00',
    success: '#0E7A46',
    warning: '#8A5A00',
    danger: '#C0392B',
    onDanger: '#FFFFFF',
    border: '#E3EBE7',
    disabledBg: '#EDF1EF',
    disabledText: '#9AA8A1',
  },
  dark: {
    bg: '#0E1512',
    surface: '#16211C',
    surfaceAlt: '#1E2C25',
    textPrimary: '#E8F1EC',
    textSecondary: '#A3B3AA',
    primary: '#4ECB86',
    onPrimary: '#06301C',
    primaryPressed: '#3DB673',
    primarySoft: '#153427',
    onPrimarySoft: '#8FE3B4',
    accent: '#E0B457',
    success: '#4ECB86',
    warning: '#E0B457',
    danger: '#F08A80',
    onDanger: '#2B0B07',
    border: '#26332C',
    disabledBg: '#1E2C25',
    disabledText: '#6E7C74',
  },
} as const;

export type ThemeColors = typeof palette.light;
export type ThemeName = keyof typeof palette;

/** Status-chip pairs (fg on bg) — never white text on saturated fills. */
export const statusChipColors = {
  light: {
    pending: { fg: '#8A5A00', bg: '#FDF3DF' },
    quote: { fg: '#8A4B00', bg: '#FCEBD9' },
    inProgress: { fg: '#0B5C55', bg: '#DDF1EE' },
    completed: { fg: '#0A5F36', bg: '#E4F3EA' },
    cancelled: { fg: '#5C6B63', bg: '#EFF2F0' },
  },
  dark: {
    pending: { fg: '#E9C67F', bg: '#3B2F14' },
    quote: { fg: '#E9B183', bg: '#3B2A16' },
    inProgress: { fg: '#7FD3CA', bg: '#123430' },
    completed: { fg: '#8FE3B4', bg: '#153427' },
    cancelled: { fg: '#A3B3AA', bg: '#26332C' },
  },
} as const;

export type StatusChipKind = keyof typeof statusChipColors.light;

/** Category icon-tile tints — low-literacy users scan by color. */
export const categoryTints = {
  light: [
    { bg: '#E4F3EA', fg: '#0E7A46' }, // plumbing / green
    { bg: '#FDF3DF', fg: '#8A5A00' }, // electric / amber
    { bg: '#DDF1EE', fg: '#0B5C55' }, // cleaning / teal
    { bg: '#FCEBD9', fg: '#8A4B00' }, // carpentry / orange
    { bg: '#EFEAF7', fg: '#5B4A9E' }, // errands / violet
    { bg: '#FBE7E7', fg: '#B3372F' }, // paint / rose
  ],
  dark: [
    { bg: '#153427', fg: '#8FE3B4' },
    { bg: '#3B2F14', fg: '#E9C67F' },
    { bg: '#123430', fg: '#7FD3CA' },
    { bg: '#3B2A16', fg: '#E9B183' },
    { bg: '#2A2440', fg: '#BDB2E8' },
    { bg: '#3A1F1D', fg: '#F0A49C' },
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
    shadowColor: '#0B2018',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 10,
    elevation: 1,
  },
  lift: {
    shadowColor: '#0B2018',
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
