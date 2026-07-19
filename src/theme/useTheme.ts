import { useColorScheme } from 'react-native';

import { palette, statusChipColors, categoryTints, type ThemeName } from '@/theme/tokens';
import { useSettings } from '@/stores/settings';

/**
 * Dark mode is built but not shipped yet — the app is pinned to light so it
 * looks identical on every phone regardless of the system setting. The
 * resolution logic and the settings toggle stay in the codebase; flip
 * THEME_SWITCHING_ENABLED to true (and unhide the Profile row) to release it.
 */
// Annotated as `boolean`, not inferred as `false` — otherwise TypeScript
// narrows the flag away and marks the resolution logic below as dead code.
export const THEME_SWITCHING_ENABLED: boolean = false;

export function useThemeName(): ThemeName {
  const system = useColorScheme();
  const pref = useSettings((s) => s.themePref);
  if (!THEME_SWITCHING_ENABLED) return 'light';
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
