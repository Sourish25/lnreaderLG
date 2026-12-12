import React, { memo, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { ThemeColors } from '@theme/types';

import ShimmerPlaceholder from '@components/Skeleton/ShimmerPlaceholder';
import { useAppSettings } from '@hooks/persisted';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import useLoadingColors from '@utils/useLoadingColors';

interface Props {
  theme: ThemeColors;
}

const SKELETON_ITEMS = [
  { height: 128, lastLineRatio: 0.72 },
  { height: 142, lastLineRatio: 0.54 },
  { height: 136, lastLineRatio: 0.8 },
  { height: 148, lastLineRatio: 0.62 },
  { height: 132, lastLineRatio: 0.7 },
] as const;

const TrackerLoading: React.FC<Props> = ({ theme }) => {
  const { width } = useWindowDimensions();
  const effectiveWidth = Math.min(960, width);
  const textWidth = Math.max(80, effectiveWidth - 156);
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const [highlightColor, backgroundColor, disableLoadingAnimations] =
    useLoadingColors(theme);

  return (
    <View style={styles.container}>
      {SKELETON_ITEMS.map((item, index) => (
        <View
          key={`tracker-skeleton-${index}`}
          style={[
            styles.loadingContainer,
            {
              backgroundColor: tokens.chromeSurface,
              borderColor: tokens.inkHairline,
            },
          ]}
        >
          <ShimmerPlaceholder
            style={styles.cover}
            shimmerColors={[backgroundColor, highlightColor, backgroundColor]}
            height={item.height}
            width={96}
            stopAutoRun={disableLoadingAnimations}
          />
          <View style={styles.loadingText}>
            <ShimmerPlaceholder
              style={styles.text}
              shimmerColors={[backgroundColor, highlightColor, backgroundColor]}
              height={16}
              width={textWidth}
              stopAutoRun={disableLoadingAnimations}
            />
            <ShimmerPlaceholder
              style={styles.text}
              shimmerColors={[backgroundColor, highlightColor, backgroundColor]}
              height={16}
              width={textWidth}
              stopAutoRun={disableLoadingAnimations}
            />
            <ShimmerPlaceholder
              style={styles.text}
              shimmerColors={[backgroundColor, highlightColor, backgroundColor]}
              height={16}
              width={textWidth * item.lastLineRatio}
              stopAutoRun={disableLoadingAnimations}
            />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    backgroundColor: 'transparent',
    flexGrow: 1,
    marginBottom: 8,
    maxWidth: 960,
    overflow: 'hidden',
    paddingHorizontal: 8,
    position: 'relative',
    width: '100%',
  },
  cover: {
    borderRadius: FOLIO_RADII.chip,
  },
  loadingContainer: {
    borderRadius: FOLIO_RADII.button,
    borderWidth: 1,
    flexDirection: 'row',
    margin: 6,
    overflow: 'hidden',
    padding: 10,
  },
  loadingText: {
    flex: 1,
    marginLeft: 14,
    overflow: 'hidden',
  },
  text: {
    borderRadius: FOLIO_RADII.chip,
    marginVertical: 5,
  },
});

export default memo(TrackerLoading);
