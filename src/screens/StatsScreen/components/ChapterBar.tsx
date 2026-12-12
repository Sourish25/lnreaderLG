import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { useAppSettings, useTheme } from '@hooks/persisted';
import { getString } from '@i18n/translations';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';

interface ChapterBarProps {
  read: number;
  total: number;
  downloaded: number;
}

export const ChapterBar: React.FC<ChapterBarProps> = ({
  read,
  total,
  downloaded,
}) => {
  const theme = useTheme();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const readPercent = total > 0 ? Math.min(read / total, 1) : 0;
  const downloadedPercent = total > 0 ? Math.min(downloaded / total, 1) : 0;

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
      <View style={styles.totalRow}>
        <Text style={[styles.totalCount, { color: theme.onSurface }]}>
          {total.toLocaleString()}
        </Text>
        <Text style={[styles.totalLabel, { color: theme.onSurfaceVariant }]}>
          {getString('statsScreen.chaptersInLibrary')}
        </Text>
      </View>
      <View
        style={[
          styles.track,
          {
            backgroundColor: theme.surfaceVariant,
            borderColor: tokens.inkHairline,
          },
        ]}
      >
        <View
          style={[
            styles.downloadedFill,
            {
              width: `${downloadedPercent * 100}%`,
              backgroundColor: theme.secondary,
            },
          ]}
        />
        <View
          style={[
            styles.fill,
            {
              width: `${readPercent * 100}%`,
              backgroundColor: theme.primary,
            },
          ]}
        />
      </View>
      <View style={styles.labelsRow}>
        <View style={styles.labelGroup}>
          <View style={[styles.dot, { backgroundColor: theme.primary }]} />
          <Text style={[styles.label, { color: theme.onSurfaceVariant }]}>
            {getString('statsScreen.readLabel')}
          </Text>
          <Text style={[styles.labelValue, { color: theme.onSurface }]}>
            {read.toLocaleString()}
          </Text>
          <Text style={[styles.percent, { color: theme.onSurfaceVariant }]}>
            {Math.round(readPercent * 100)}%
          </Text>
        </View>
        <View style={styles.labelGroup}>
          <View style={[styles.dot, { backgroundColor: theme.secondary }]} />
          <Text style={[styles.label, { color: theme.onSurfaceVariant }]}>
            {getString('statsScreen.downloadedLabel')}
          </Text>
          <Text style={[styles.labelValue, { color: theme.onSurface }]}>
            {downloaded.toLocaleString()}
          </Text>
          <Text style={[styles.percent, { color: theme.onSurfaceVariant }]}>
            {Math.round(downloadedPercent * 100)}%
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: FOLIO_RADII.card,
    borderWidth: 1,
    marginBottom: 20,
    padding: 16,
  },
  downloadedFill: {
    borderRadius: FOLIO_RADII.pill,
    bottom: 0,
    left: 0,
    opacity: 0.35,
    position: 'absolute',
    top: 0,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 12,
  },
  totalCount: {
    fontSize: 28,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
  },
  totalLabel: {
    fontSize: 13,
  },
  track: {
    height: 9,
    borderRadius: FOLIO_RADII.pill,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    height: '100%',
    borderRadius: FOLIO_RADII.pill,
  },
  labelsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 16,
    rowGap: 6,
    marginTop: 12,
  },
  labelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: FOLIO_RADII.pill,
  },
  label: {
    fontSize: 12,
  },
  labelValue: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  percent: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
});
