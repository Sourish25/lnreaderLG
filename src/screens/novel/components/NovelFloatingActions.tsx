import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { AnimatedFAB } from 'react-native-paper';
import { useAppSettings } from '@hooks/persisted';
import { ThemeColors } from '@theme/types';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { NOVEL_FAB_HEIGHT, NOVEL_FAB_MARGIN } from '../novelLayout';

interface NovelFloatingActionsProps {
  bottomInset: number;
  continueLabel: string;
  isContinueExtended: boolean;
  loading: boolean;
  onContinue: () => void;
  onScrollToTop: () => void;
  showContinue: boolean;
  showScrollToTop: boolean;
  theme: ThemeColors;
}

const NovelFloatingActions = ({
  bottomInset,
  continueLabel,
  isContinueExtended,
  loading,
  onContinue,
  onScrollToTop,
  showContinue,
  showScrollToTop,
  theme,
}: NovelFloatingActionsProps) => {
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const scrollToTopStyle = useMemo(
    () => [
      styles.scrollToTop,
      {
        backgroundColor: tokens.chromeElevated,
        borderColor: tokens.rimTop,
        marginBottom: bottomInset,
        shadowColor: tokens.shadowColor,
      },
    ],
    [bottomInset, tokens.chromeElevated, tokens.rimTop, tokens.shadowColor],
  );
  const continueStyle = useMemo(
    () => [
      styles.continue,
      {
        backgroundColor: theme.primary,
        borderColor: tokens.activePillRim,
        marginBottom: bottomInset,
        shadowColor: tokens.shadowColor,
      },
    ],
    [bottomInset, theme.primary, tokens.activePillRim, tokens.shadowColor],
  );

  return (
    <>
      {showScrollToTop ? (
        <AnimatedFAB
          style={scrollToTopStyle}
          color={theme.primary}
          icon="arrow-up"
          label=""
          extended={false}
          onPress={onScrollToTop}
          visible
        />
      ) : null}
      {showContinue ? (
        <AnimatedFAB
          style={continueStyle}
          extended={isContinueExtended && !loading}
          color={theme.onPrimary}
          uppercase={false}
          label={continueLabel}
          icon="play"
          onPress={onContinue}
        />
      ) : null}
    </>
  );
};

export default memo(NovelFloatingActions);

const styles = StyleSheet.create({
  continue: {
    borderRadius: FOLIO_RADII.card,
    borderWidth: 1,
    bottom: NOVEL_FAB_MARGIN,
    elevation: 6,
    height: NOVEL_FAB_HEIGHT,
    margin: NOVEL_FAB_MARGIN,
    position: 'absolute',
    right: 0,
  },
  scrollToTop: {
    borderRadius: FOLIO_RADII.card,
    borderWidth: 1,
    bottom: NOVEL_FAB_MARGIN,
    elevation: 5,
    position: 'absolute',
  },
});
