export interface MD3ThemeType {
  id: number;
  name: string;
  isDark: boolean;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  background: string;
  onBackground: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  shadow: string;
  scrim: string;
  inverseSurface: string;
  inverseOnSurface: string;
  inversePrimary: string;
  surfaceDisabled: string;
  onSurfaceDisabled: string;
  backdrop: string;
}

export interface FolioSurfaceTokens {
  chromeSurface: string;
  chromeElevated: string;
  chromeTintTop: string;
  chromeTintBottom: string;
  rimTop: string;
  rimMid: string;
  rimBottom: string;
  activePillTop: string;
  activePillBottom: string;
  activePillRim: string;
  inkHairline: string;
  accentGlow: string;
  shadowColor: string;
}

export interface ThemeColors extends MD3ThemeType {
  rippleColor?: string;
  surfaceContainerLow?: string;
  surfaceContainerHigh?: string;
  surface2?: string;
  overlay3?: string;
  surfaceReader?: string;
  folio?: FolioSurfaceTokens;
}
