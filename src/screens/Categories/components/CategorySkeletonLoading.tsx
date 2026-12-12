import React, { memo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { FOLIO_RADII } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';
import useLoadingColors from '@utils/useLoadingColors';
import ShimmerPlaceholder from '@components/Skeleton/ShimmerPlaceholder';

const SKELETON_ITEMS = Array.from({ length: 6 });

interface Props {
  width?: number;
  height: number;
  theme: ThemeColors;
}

const CategorySkeletonLoading: React.FC<Props> = ({ height, width, theme }) => {
  const window = useWindowDimensions();
  const maxCardWidth = Math.max(160, Math.min(760, window.width) - 32);
  const cardWidth = width ? Math.min(width, maxCardWidth) : maxCardWidth;
  const [highlightColor, backgroundColor, disableLoadingAnimations] =
    useLoadingColors(theme);

  const renderLoadingCard = (_: unknown, index: number) => {
    return (
      <View key={`category-skeleton-${index}`}>
        <ShimmerPlaceholder
          style={styles.categoryCard}
          shimmerColors={[backgroundColor, highlightColor, backgroundColor]}
          height={height}
          width={cardWidth}
          stopAutoRun={disableLoadingAnimations}
        />
      </View>
    );
  };

  return (
    <View style={styles.contentCtn}>
      {SKELETON_ITEMS.map(renderLoadingCard)}
    </View>
  );
};

const styles = StyleSheet.create({
  categoryCard: {
    borderRadius: FOLIO_RADII.button,
    marginHorizontal: 16,
  },
  contentCtn: {
    alignSelf: 'center',
    gap: 8,
    maxWidth: 760,
    paddingBottom: 100,
    paddingVertical: 16,
    width: '100%',
  },
});

export default memo(CategorySkeletonLoading);
