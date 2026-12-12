import Color from 'color';
import { FolioSurfaceTokens, ThemeColors } from '@theme/types';

export const FOLIO_RADII = {
  chip: 12,
  button: 16,
  card: 20,
  sheet: 24,
  capsule: 26,
  dock: 28,
  pill: 999,
} as const;

export const FOLIO_SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const FOLIO_SPRINGS = {
  capsule: {
    damping: 20,
    stiffness: 280,
    mass: 0.85,
  },
  press: {
    damping: 18,
    stiffness: 360,
    mass: 0.7,
  },
  ambient: {
    damping: 24,
    stiffness: 140,
    mass: 1,
  },
} as const;

function safeColor(
  value: string | undefined,
  fallback: string,
): ReturnType<typeof Color> {
  if (!value) {
    return Color(fallback);
  }
  try {
    return Color(value);
  } catch {
    return Color(fallback);
  }
}

export function colorToRgbaTuple(
  value: string | undefined,
  fallback = '#000000',
): [number, number, number, number] {
  const c = safeColor(value, fallback);
  return [
    c.red() / 255,
    c.green() / 255,
    c.blue() / 255,
    Number.isFinite(c.alpha()) ? c.alpha() : 1,
  ];
}

function compositeOverColor(
  fg: ReturnType<typeof Color>,
  bg: ReturnType<typeof Color>,
): ReturnType<typeof Color> {
  const a = Number.isFinite(fg.alpha()) ? fg.alpha() : 1;
  if (a >= 0.999) {
    return fg.rgb();
  }
  return Color.rgb(
    fg.red() * a + bg.red() * (1 - a),
    fg.green() * a + bg.green() * (1 - a),
    fg.blue() * a + bg.blue() * (1 - a),
  );
}

function minContrastAgainst(
  fill: ReturnType<typeof Color>,
  backdrop: ReturnType<typeof Color>,
  fgTargets: ReturnType<typeof Color>[],
): number {
  const resolved = compositeOverColor(fill, backdrop);
  return Math.min(...fgTargets.map(fg => resolved.contrast(fg)));
}

function ensurePillFillContrast(
  candidate: ReturnType<typeof Color>,
  backdrop: ReturnType<typeof Color>,
  fgTargets: ReturnType<typeof Color>[],
  fallbackTarget: ReturnType<typeof Color>,
  minRatio = 4.6,
): ReturnType<typeof Color> {
  if (minContrastAgainst(candidate, backdrop, fgTargets) >= minRatio) {
    return candidate;
  }
  const alpha = Number.isFinite(candidate.alpha()) ? candidate.alpha() : 1;
  const opaque = candidate.alpha(1);
  for (let step = 0.05; step <= 1.001; step += 0.05) {
    const mixed = opaque.mix(fallbackTarget, Math.min(step, 1)).alpha(alpha);
    if (minContrastAgainst(mixed, backdrop, fgTargets) >= minRatio) {
      return mixed;
    }
  }
  return fallbackTarget.alpha(1);
}

export function computeFolioTokens(
  colors: Partial<ThemeColors>,
  options?: { ePaper?: boolean; isAmoled?: boolean },
): FolioSurfaceTokens {
  const isDark = Boolean(colors.isDark);
  const ePaper = Boolean(options?.ePaper);
  const isAmoled = Boolean(options?.isAmoled && isDark);

  const surface = safeColor(colors.surface, isDark ? '#141519' : '#FAF9FC');
  const onSurface = safeColor(colors.onSurface, isDark ? '#E4E2E6' : '#1B1B1F');
  const primary = safeColor(colors.primary, isDark ? '#B1C5FF' : '#0057CE');
  const secondaryContainer = safeColor(
    colors.secondaryContainer,
    isDark ? '#404659' : '#DCE2F9',
  );
  const onSecondaryContainer = safeColor(
    colors.onSecondaryContainer,
    isDark ? '#E4E2E6' : '#1B1B1F',
  );
  const outlineVariant = safeColor(
    colors.outlineVariant,
    isDark ? '#44464F' : '#C5C6D0',
  );
  const pillTextTargets = [onSecondaryContainer, onSurface];

  if (ePaper) {
    const flatBg = surface.hex();
    const flatBorder = onSurface.alpha(0.3).rgb().string();
    const ePaperPill = ensurePillFillContrast(
      secondaryContainer,
      surface,
      pillTextTargets,
      isDark ? Color('#000000') : Color('#FFFFFF'),
    ).hex();
    return {
      chromeSurface: flatBg,
      chromeElevated: flatBg,
      chromeTintTop: flatBg,
      chromeTintBottom: flatBg,
      rimTop: flatBorder,
      rimMid: flatBorder,
      rimBottom: flatBorder,
      activePillTop: ePaperPill,
      activePillBottom: ePaperPill,
      activePillRim: onSurface.alpha(0.45).rgb().string(),
      inkHairline: flatBorder,
      accentGlow: primary.alpha(0.08).rgb().string(),
      shadowColor: 'transparent',
    };
  }

  if (isDark) {
    const baseDark = isAmoled ? Color('#090B10') : surface;
    const darkAnchor =
      baseDark.luminosity() < 0.04 ? baseDark : Color('#090B10');
    const rawPillTop = secondaryContainer
      .mix(Color('#FFFFFF'), 0.06)
      .alpha(0.92);
    const rawPillBottom = secondaryContainer.mix(baseDark, 0.1).alpha(0.95);
    return {
      chromeSurface: baseDark
        .mix(primary, isAmoled ? 0.05 : 0.07)
        .alpha(isAmoled ? 0.94 : 0.92)
        .rgb()
        .string(),
      chromeElevated: baseDark
        .mix(primary, 0.1)
        .mix(Color('#FFFFFF'), 0.03)
        .alpha(0.95)
        .rgb()
        .string(),
      chromeTintTop: baseDark
        .mix(Color('#FFFFFF'), isAmoled ? 0.07 : 0.1)
        .mix(primary, 0.08)
        .alpha(0.94)
        .rgb()
        .string(),
      chromeTintBottom: baseDark.mix(primary, 0.03).alpha(0.96).rgb().string(),
      rimTop: Color('#FFFFFF')
        .mix(primary, 0.22)
        .alpha(isAmoled ? 0.26 : 0.22)
        .rgb()
        .string(),
      rimMid: Color('#FFFFFF').alpha(0.07).rgb().string(),
      rimBottom: Color('#000000').alpha(0.55).rgb().string(),
      activePillTop: ensurePillFillContrast(
        rawPillTop,
        surface,
        pillTextTargets,
        darkAnchor,
      )
        .rgb()
        .string(),
      activePillBottom: ensurePillFillContrast(
        rawPillBottom,
        surface,
        pillTextTargets,
        darkAnchor,
      )
        .rgb()
        .string(),
      activePillRim: primary
        .mix(Color('#FFFFFF'), 0.3)
        .alpha(0.42)
        .rgb()
        .string(),
      inkHairline: outlineVariant.alpha(0.5).rgb().string(),
      accentGlow: primary.alpha(0.28).rgb().string(),
      shadowColor: 'rgba(0, 0, 0, 0.5)',
    };
  }

  const rawLightTop = secondaryContainer.mix(Color('#FFFFFF'), 0.25);
  const rawLightBottom = secondaryContainer.mix(primary, 0.08);
  return {
    chromeSurface: surface.mix(primary, 0.04).alpha(0.92).rgb().string(),
    chromeElevated: surface
      .mix(primary, 0.06)
      .mix(Color('#FFFFFF'), 0.35)
      .alpha(0.96)
      .rgb()
      .string(),
    chromeTintTop: surface
      .mix(Color('#FFFFFF'), 0.55)
      .mix(primary, 0.03)
      .alpha(0.96)
      .rgb()
      .string(),
    chromeTintBottom: surface.mix(primary, 0.07).alpha(0.91).rgb().string(),
    rimTop: Color('#FFFFFF').mix(primary, 0.1).alpha(0.92).rgb().string(),
    rimMid: outlineVariant.alpha(0.32).rgb().string(),
    rimBottom: onSurface.alpha(0.11).rgb().string(),
    activePillTop: ensurePillFillContrast(
      rawLightTop,
      surface,
      pillTextTargets,
      Color('#FFFFFF'),
    )
      .rgb()
      .string(),
    activePillBottom: ensurePillFillContrast(
      rawLightBottom,
      surface,
      pillTextTargets,
      Color('#FFFFFF'),
    )
      .rgb()
      .string(),
    activePillRim: primary
      .mix(Color('#FFFFFF'), 0.35)
      .alpha(0.28)
      .rgb()
      .string(),
    inkHairline: outlineVariant.alpha(0.42).rgb().string(),
    accentGlow: primary.alpha(0.18).rgb().string(),
    shadowColor: 'rgba(15, 23, 42, 0.12)',
  };
}

export function getFolioTokens(
  theme: Partial<ThemeColors>,
  ePaper = false,
): FolioSurfaceTokens {
  if (!ePaper && theme.folio) {
    return theme.folio;
  }
  return computeFolioTokens(theme, { ePaper });
}

/** Soft translucent accent pill fill + hairline rim paired with accessible accent text. */
export function getFolioAccentPillColors(
  theme: Partial<ThemeColors>,
  ePaper = false,
): {
  backgroundColor: string;
  borderColor: string;
  textColor: string;
} {
  const isDark = Boolean(theme.isDark);
  const surfaceBase = safeColor(
    theme.surface ?? theme.background,
    isDark ? '#141519' : '#FAF9FC',
  );
  const backdropBase = safeColor(
    theme.background ?? theme.surface,
    isDark ? '#141519' : '#FAF9FC',
  );
  const primary = safeColor(theme.primary, isDark ? '#B1C5FF' : '#0057CE');
  const contrastTarget = isDark ? Color('#000000') : Color('#FFFFFF');
  const textTarget = isDark ? Color('#FFFFFF') : Color('#000000');

  let bgColor = ePaper
    ? surfaceBase
    : surfaceBase
        .mix(primary, isDark ? 0.18 : 0.11)
        .alpha(isDark ? 0.92 : 0.94);

  if (
    !ePaper &&
    compositeOverColor(bgColor, backdropBase).contrast(primary) < 4.55
  ) {
    for (let step = 0.1; step <= 1.001; step += 0.1) {
      const candidate = surfaceBase
        .mix(contrastTarget, Math.min(step, 1))
        .mix(primary, isDark ? 0.08 : 0.05)
        .alpha(isDark ? 0.95 : 0.96);
      bgColor = candidate;
      if (
        compositeOverColor(candidate, backdropBase).contrast(primary) >= 4.55
      ) {
        break;
      }
    }
  }

  const resolvedBg = compositeOverColor(bgColor, backdropBase);
  let textColor = primary;
  if (resolvedBg.contrast(textColor) < 4.55) {
    for (let step = 0.05; step <= 1.001; step += 0.05) {
      const candidateText = primary.mix(textTarget, Math.min(step, 1));
      if (resolvedBg.contrast(candidateText) >= 4.6) {
        textColor = candidateText;
        break;
      }
    }
  }

  return {
    backgroundColor: ePaper ? bgColor.hex() : bgColor.rgb().string(),
    borderColor: primary
      .alpha(ePaper ? 0.45 : isDark ? 0.36 : 0.24)
      .rgb()
      .string(),
    textColor: textColor.hex(),
  };
}
