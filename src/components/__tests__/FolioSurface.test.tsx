import './mocks';
import { Fragment } from 'react';
import { fireEvent, render, screen } from '@test-utils';
import { Text } from 'react-native';
import { computeFolioTokens, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';
import FolioSurface from '../FolioSurface/FolioSurface';

describe('FolioSurface and Folio tokens', () => {
  it('mounts Skia Canvas after non-zero layout and hides it in ePaper mode', () => {
    const tokensTheme = {
      isDark: false,
      surface: '#FFFFFF',
      onSurface: '#111111',
      primary: '#0057CE',
      primaryContainer: '#DAE2FF',
      secondaryContainer: '#DCE2F9',
      outlineVariant: '#C5C6D0',
    } as ThemeColors;

    const { rerender } = render(
      <FolioSurface testID="folio-surface" theme={tokensTheme} variant="dock">
        <Text>Dock Content</Text>
      </FolioSurface>,
      { wrapper: Fragment },
    );

    expect(screen.getByText('Dock Content')).toBeOnTheScreen();
    expect(screen.queryByTestId('skia-canvas')).toBeNull();

    fireEvent(screen.getByTestId('folio-surface'), 'layout', {
      nativeEvent: { layout: { width: 320, height: 64 } },
    });

    expect(screen.getByTestId('skia-canvas')).toBeOnTheScreen();

    rerender(
      <FolioSurface
        testID="folio-surface"
        theme={tokensTheme}
        variant="dock"
        ePaper
      >
        <Text>Dock Content</Text>
      </FolioSurface>,
    );

    expect(screen.queryByTestId('skia-canvas')).toBeNull();
  });

  it('derives valid Folio tokens even for partial test theme objects', () => {
    const minimal = { outline: '#999999' } as ThemeColors;
    const derived = getFolioTokens(minimal);
    const ePaperDerived = computeFolioTokens(minimal, { ePaper: true });

    expect(derived.chromeSurface).toContain('rgba');
    expect(derived.rimTop).toContain('rgba');
    expect(ePaperDerived.shadowColor).toBe('transparent');
  });
});
