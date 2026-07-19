import { useColorScheme } from 'react-native';

import { palette, statusChipColors, categoryTints, type ThemeName } from '@/theme/tokens';
import { useSettings } from '@/stores/settings';

export function useThemeName(): ThemeName {
  const system = useColorScheme();
  const pref = useSettings((s) => s.themePref);
  if (pref === 'light' || pref === 'dark') return pref;
  return system === 'dark' ? 'dark' : 'light';
}

/** Resolved theme: colors + theme-dependent token groups. */
export function useTheme() {
  const name = useThemeName();
  return {
    name,
    isDark: name === 'dark',
    colors: palette[name],
    chips: statusChipColors[name],
    tints: categoryTints[name],
  };
}

export type Theme = ReturnType<typeof useTheme>;
