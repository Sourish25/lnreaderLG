import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { NovelCoverImage } from '@components';
import { useAppSettings } from '@hooks/persisted';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';

interface Props {
  novel: {
    novelName: string;
    novelCover: string;
    score: string;
    info: string[];
  };
  onPress: () => void;
  theme: ThemeColors;
}

const DiscoverNovelCard: React.FC<Props> = ({ novel, onPress, theme }) => {
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: tokens.chromeSurface,
          borderColor: tokens.inkHairline,
        },
      ]}
    >
      <Pressable
        style={styles.pressable}
        onPress={onPress}
        android_ripple={{ color: theme.rippleColor }}
      >
        <NovelCoverImage
          uri={novel.novelCover}
          theme={theme}
          iconSize={32}
          style={[styles.cover, { borderColor: tokens.inkHairline }]}
        />
        <View style={styles.infoContainer}>
          <Text
            style={[styles.title, { color: theme.onSurface }]}
            numberOfLines={2}
          >
            {novel.novelName}
          </Text>
          <Text style={[styles.small, { color: theme.onSurface }]}>
            Score:{' '}
            <Text style={{ color: theme.onSurfaceVariant }}>{novel.score}</Text>
          </Text>
          {novel?.info?.[1] ? (
            <Text style={[styles.small, { color: theme.onSurface }]}>
              Type:{' '}
              <Text style={{ color: theme.onSurfaceVariant }}>
                {novel.info[1]}
              </Text>
            </Text>
          ) : null}
          {novel?.info?.[2] ? (
            <Text style={[styles.small, { color: theme.onSurface }]}>
              Published:{' '}
              <Text style={{ color: theme.onSurfaceVariant }}>
                {novel.info[2]}
              </Text>
            </Text>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
};

export default DiscoverNovelCard;

const styles = StyleSheet.create({
  container: {
    borderRadius: FOLIO_RADII.button,
    borderWidth: 1,
    flex: 1,
    margin: 6,
    overflow: 'hidden',
  },
  cover: {
    borderRadius: FOLIO_RADII.chip,
    borderWidth: StyleSheet.hairlineWidth,
    height: 140,
    width: 96,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingLeft: 14,
    paddingRight: 4,
  },
  pressable: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    minHeight: 160,
    padding: 10,
  },
  small: {
    fontSize: 12.5,
    marginVertical: 3,
  },
  title: {
    fontSize: 15.5,
    fontWeight: '600',
    lineHeight: 21,
    marginBottom: 4,
  },
});
