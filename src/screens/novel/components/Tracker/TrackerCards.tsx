import React, { useCallback, useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { IconButton } from 'react-native-paper';

import { useAppSettings, useTheme } from '@hooks/persisted';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import {
  getAniListScoreFormatting,
  getKitsuScoreFormatting,
} from './constants';
import { AddTrackingCardProps, TrackedItemCardProps } from './types';

export const AddTrackingCard: React.FC<AddTrackingCardProps> = ({
  onPress,
  icon,
}) => {
  const theme = useTheme();

  return (
    <View style={styles.addCardContainer}>
      <Image source={icon} style={styles.trackerIcon} fadeDuration={0} />
      <View style={styles.addCardPressableContainer}>
        <Pressable
          style={styles.rippleContainer}
          android_ripple={{
            color: theme.rippleColor,
            borderless: true,
          }}
          onPress={onPress}
        >
          <Text style={[{ color: theme.primary }, styles.addTrackingText]}>
            Add Tracking
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export const TrackedItemCard: React.FC<TrackedItemCardProps> = ({
  tracker,
  onUntrack,
  trackItem,
  onSetStatus,
  onSetChapters,
  onSetScore,
  getStatus,
  icon,
}) => {
  const theme = useTheme();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const borderColor = tokens.inkHairline;

  const renderScore = useCallback(() => {
    if (trackItem.score === 0) {
      return '-';
    }

    if (tracker.name === 'AniList') {
      const formatting = getAniListScoreFormatting(
        tracker.auth.meta.scoreFormat,
        true,
      );
      return formatting.label(trackItem.score);
    }

    if (tracker.name === 'MangaUpdates') {
      /* Show decimal for MangaUpdates if it has decimal places */
      return Number.isInteger(trackItem.score)
        ? trackItem.score.toString()
        : trackItem.score.toFixed(1);
    }

    if (tracker.name === 'Kitsu') {
      return getKitsuScoreFormatting().label(trackItem.score);
    }

    return trackItem.score;
  }, [tracker, trackItem.score]);

  const renderChapters = useCallback(() => {
    const total = trackItem.totalChapters ? trackItem.totalChapters : '-';
    return `${trackItem.progress}/${total}`;
  }, [trackItem.progress, trackItem.totalChapters]);

  return (
    <View
      style={[
        {
          backgroundColor: tokens.chromeSurface,
          borderColor: tokens.inkHairline,
        },
        styles.cardContainer,
      ]}
    >
      <View style={[styles.titleContainer, { borderBottomColor: borderColor }]}>
        <Image source={icon} style={styles.trackerIcon} fadeDuration={0} />
        <View style={styles.listItemContainer}>
          <Text
            style={[{ color: theme.onSurface }, styles.listItem]}
            numberOfLines={2}
          >
            {trackItem.title}
          </Text>
          <IconButton
            icon="close"
            iconColor={theme.onSurfaceVariant}
            size={21}
            style={styles.untrackButton}
            onPress={onUntrack}
          />
        </View>
      </View>
      <View style={styles.trackedItemRow}>
        <Pressable
          style={[{ borderRightColor: borderColor }, styles.listItemLeft]}
          android_ripple={{ color: theme.rippleColor }}
          onPress={onSetStatus}
        >
          <Text style={[{ color: theme.onSurfaceVariant }, styles.listItem]}>
            {getStatus(trackItem.status)}
          </Text>
        </Pressable>
        <Pressable
          style={styles.flex1}
          android_ripple={{ color: theme.rippleColor }}
          onPress={onSetChapters}
        >
          <Text style={[{ color: theme.onSurfaceVariant }, styles.listItem]}>
            {renderChapters()}
          </Text>
        </Pressable>
        <Pressable
          style={[{ borderLeftColor: borderColor }, styles.listItemRight]}
          android_ripple={{ color: theme.rippleColor }}
          onPress={onSetScore}
        >
          <Text style={[{ color: theme.onSurfaceVariant }, styles.listItem]}>
            {renderScore()}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  addCardContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    margin: 16,
  },
  addCardPressableContainer: {
    borderRadius: FOLIO_RADII.button,
    flex: 1,
    flexDirection: 'row',
    marginHorizontal: 16,
    minHeight: 44,
    overflow: 'hidden',
  },
  addTrackingText: {
    textAlignVertical: 'center',
  },
  cardContainer: {
    borderRadius: FOLIO_RADII.card,
    borderWidth: 1,
    margin: 8,
    overflow: 'hidden',
  },
  flex1: {
    flex: 1,
  },
  listItem: {
    flex: 1,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  listItemContainer: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
  },
  listItemLeft: {
    borderRightWidth: 1,
    flex: 1,
  },
  listItemRight: {
    borderLeftWidth: 1,
    flex: 1,
  },
  rippleContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 8,
  },
  titleContainer: {
    alignItems: 'center',
    borderBottomWidth: 1,
    flexDirection: 'row',
    padding: 4,
  },
  trackedItemRow: {
    flexDirection: 'row',
    height: 50,
  },
  trackerIcon: {
    borderRadius: 10,
    height: 40,
    width: 40,
  },
  untrackButton: {
    borderRadius: 22,
    height: 44,
    width: 44,
  },
});
