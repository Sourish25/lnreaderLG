import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import dayjs from 'dayjs';

import { IconButtonV2, NovelCoverImage } from '@components';
import { getString } from '@i18n/translations';
import { useAppSettings, useTheme } from '@hooks/persisted';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';

import { History } from '@database/types';
import { HistoryScreenProps } from '@navigators/types';

interface HistoryCardProps {
  history: History;
  onRemove: (history: History) => void;
}

const HistoryCard: React.FC<HistoryCardProps> = ({ history, onRemove }) => {
  const theme = useTheme();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const { navigate } = useNavigation<HistoryScreenProps['navigation']>();

  return (
    <View style={[styles.wrapper, { borderBottomColor: tokens.inkHairline }]}>
      <Pressable
        style={styles.row}
        android_ripple={{ color: theme.rippleColor }}
        onPress={() =>
          navigate('ReaderStack', {
            screen: 'Chapter',
            params: {
              novel: {
                id: history.novelId,
                path: history.novelPath,
                name: history.novelName,
                pluginId: history.pluginId,
                cover: history.novelCover,
                inLibrary: history.inLibrary,
              },
              chapter: history,
            },
          })
        }
      >
        <Pressable
          onPress={event => {
            event.stopPropagation();
            navigate('ReaderStack', {
              screen: 'Novel',
              params: {
                name: history.novelName,
                path: history.novelPath,
                cover: history.novelCover,
                pluginId: history.pluginId,
                inLibrary: history.inLibrary,
              },
            });
          }}
        >
          <NovelCoverImage
            uri={history.novelCover}
            theme={theme}
            iconSize={24}
            style={[styles.cover, { borderColor: tokens.inkHairline }]}
          />
        </Pressable>
        <View style={styles.detailsContainer}>
          <Text
            numberOfLines={2}
            style={[{ color: theme.onSurface }, styles.novelName]}
          >
            {history.novelName}
          </Text>
          <Text style={{ color: theme.onSurfaceVariant }}>
            {`${getString('historyScreen.chapter')} ${
              history.chapterNumber
            } • ${dayjs(history.readTime).format('LT').toUpperCase()}` +
              `${
                history.progress && history.progress > 0
                  ? ' • ' + history.progress + '%'
                  : ''
              }`}
          </Text>
        </View>
        <View style={styles.buttonSpacer} />
      </Pressable>
      <View style={styles.buttonContainer}>
        <IconButtonV2
          accessibilityLabel={getString('common.remove')}
          name="delete-outline"
          padding={10}
          theme={theme}
          onPress={() => onRemove(history)}
        />
      </View>
    </View>
  );
};

export default HistoryCard;

const styles = StyleSheet.create({
  buttonContainer: {
    bottom: 8,
    justifyContent: 'center',
    position: 'absolute',
    right: 12,
    top: 8,
  },
  buttonSpacer: {
    width: 44,
  },
  cover: {
    borderRadius: FOLIO_RADII.chip,
    borderWidth: StyleSheet.hairlineWidth,
    height: 82,
    width: 56,
  },
  detailsContainer: {
    flex: 1,
    justifyContent: 'center',
    marginStart: 16,
    minHeight: 80,
  },
  novelName: {
    fontWeight: '600',
    marginBottom: 4,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  wrapper: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
