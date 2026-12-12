import Color from 'color';
import {
  computeFolioTokens,
  getFolioAccentPillColors,
  getFolioTokens,
} from '@theme/folioDesignSystem';
import { darkThemes, E_PAPER_THEME_ID, lightThemes } from '@theme/md3';
import { ThemeColors } from '@theme/types';

function compositeOver(
  foreground: string,
  background: string,
): ReturnType<typeof Color> {
  const fg = Color(foreground);
  const bg = Color(background);
  const alpha = fg.alpha();
  if (alpha >= 1) {
    return fg.rgb();
  }
  return Color.rgb(
    fg.red() * alpha + bg.red() * (1 - alpha),
    fg.green() * alpha + bg.green() * (1 - alpha),
    fg.blue() * alpha + bg.blue() * (1 - alpha),
  );
}

function getContrastRatio(
  textColor: string,
  fillColor: string,
  backdropColor: string,
): number {
  const resolvedBg = compositeOver(fillColor, backdropColor);
  const resolvedFg = compositeOver(textColor, resolvedBg.rgb().string());
  return resolvedFg.contrast(resolvedBg);
}

const findThemeById = (themes: ThemeColors[], id: number): ThemeColors => {
  const found = themes.find(theme => theme.id === id);
  if (!found) {
    throw new Error(`Missing expected MD3 theme with id ${id}`);
  }
  return found;
};

describe('folioDesignSystem WCAG AA token contrast', () => {
  const amoledDarkThemes: ThemeColors[] = darkThemes.map(theme => ({
    ...theme,
    background: '#000000',
    surface: '#000000',
  }));

  it('keeps activePillTop and activePillBottom >= 4.5:1 for dark themes including yinyang.dark and catppuccin.dark', () => {
    const darkCases = [
      ...darkThemes.map(theme => ({
        mode: 'dark',
        theme,
        isAmoled: false,
      })),
      ...amoledDarkThemes.map(theme => ({
        mode: 'amoled',
        theme,
        isAmoled: true,
      })),
    ];

    for (const { theme, isAmoled } of darkCases) {
      const tokens = computeFolioTokens(theme, {
        ePaper: theme.id === E_PAPER_THEME_ID,
        isAmoled,
      });

      for (const pillFill of [tokens.activePillTop, tokens.activePillBottom]) {
        expect(
          getContrastRatio(theme.onSecondaryContainer, pillFill, theme.surface),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          getContrastRatio(theme.onSurface, pillFill, theme.surface),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('prevents bright primaryContainer from leaking into dark activePillTop on yinyang.dark and catppuccin.dark', () => {
    const catppuccinDark = findThemeById(darkThemes, 107);
    const yinyangDark = findThemeById(darkThemes, 108);

    for (const theme of [yinyangDark, catppuccinDark]) {
      for (const isAmoled of [false, true]) {
        const backdrop = isAmoled ? '#000000' : theme.background;
        const targetTheme = isAmoled
          ? { ...theme, background: '#000000', surface: '#000000' }
          : theme;
        const tokens = computeFolioTokens(targetTheme, { isAmoled });

        expect(
          getContrastRatio(
            targetTheme.onSecondaryContainer,
            tokens.activePillTop,
            backdrop,
          ),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          getContrastRatio(
            targetTheme.onSurface,
            tokens.activePillTop,
            backdrop,
          ),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('keeps activePillTop and activePillBottom >= 4.5:1 across all light themes', () => {
    for (const theme of lightThemes) {
      const tokens = computeFolioTokens(theme, {
        ePaper: theme.id === E_PAPER_THEME_ID,
      });

      for (const pillFill of [tokens.activePillTop, tokens.activePillBottom]) {
        expect(
          getContrastRatio(theme.onSecondaryContainer, pillFill, theme.surface),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          getContrastRatio(theme.onSurface, pillFill, theme.surface),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('returns flat accessible tokens in e-Paper mode across all light and dark themes', () => {
    for (const theme of [...lightThemes, ...darkThemes]) {
      const tokens = getFolioTokens(theme, true);
      expect(tokens.shadowColor).toBe('transparent');
      expect(tokens.chromeSurface).toBe(Color(theme.surface).hex());
      expect(tokens.chromeElevated).toBe(Color(theme.surface).hex());

      for (const pillFill of [tokens.activePillTop, tokens.activePillBottom]) {
        expect(
          getContrastRatio(theme.onSecondaryContainer, pillFill, theme.surface),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          getContrastRatio(theme.onSurface, pillFill, theme.surface),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('keeps getFolioAccentPillColors text vs background >= 4.5:1 across themes and modes', () => {
    const allThemes = [...lightThemes, ...darkThemes, ...amoledDarkThemes];
    for (const theme of allThemes) {
      for (const ePaper of [false, true]) {
        const pill = getFolioAccentPillColors(theme, ePaper) as {
          backgroundColor: string;
          borderColor: string;
          textColor?: string;
        };
        const textColor = pill.textColor ?? theme.primary;
        expect(
          getContrastRatio(textColor, pill.backgroundColor, theme.background),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('keeps chromeSurface and chromeElevated >= 4.5:1 against onSurface and onSurfaceVariant', () => {
    for (const theme of [...lightThemes, ...darkThemes, ...amoledDarkThemes]) {
      const tokens = getFolioTokens(theme, theme.id === E_PAPER_THEME_ID);
      for (const surfaceFill of [tokens.chromeSurface, tokens.chromeElevated]) {
        expect(
          getContrastRatio(theme.onSurface, surfaceFill, theme.background),
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          getContrastRatio(
            theme.onSurfaceVariant,
            surfaceFill,
            theme.background,
          ),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
