import React, { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';

import { ThemeColors } from '@theme/types';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { type ImageRequestInit, NovelItem } from '@plugins/types';
import { NovelInfo } from '@database/types';
import NovelCoverImage from './NovelCoverImage';

interface ListViewProps {
  item: NovelItem | NovelInfo;
  downloadBadge?: React.ReactNode;
  unreadBadge?: React.ReactNode;
  inLibraryBadge?: React.ReactNode;
  theme: ThemeColors;
  onPress: () => void;
  isSelected?: boolean;
  onLongPress?: () => void;
  continueReadingButton?: React.ReactNode;
  requestInit?: ImageRequestInit;
}

const ListView = ({
  item,
  downloadBadge,
  unreadBadge,
  inLibraryBadge,
  theme,
  onPress,
  isSelected,
  onLongPress,
  continueReadingButton,
  requestInit,
}: ListViewProps) => {
  const tokens = useMemo(() => getFolioTokens(theme ?? {}), [theme]);
  const fadedImage = { opacity: inLibraryBadge ? 0.5 : 1 };
  return (
    <Pressable
      android_ripple={{ color: theme.rippleColor }}
      style={[
        styles.listView,
        { borderBottomColor: tokens.inkHairline },
        isSelected && {
          backgroundColor: tokens.activePillTop,
        },
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <NovelCoverImage
        uri={item.cover}
        requestInit={requestInit}
        theme={theme}
        iconSize={20}
        style={[
          styles.extensionIcon,
          { borderColor: tokens.inkHairline },
          fadedImage,
        ]}
      />
      <Text
        style={[{ color: theme.onSurface }, styles.novelName]}
        numberOfLines={1}
      >
        {item.name}
      </Text>
      <View style={styles.badgeContainer}>
        {downloadBadge}
        {unreadBadge}
        {inLibraryBadge}
      </View>
      {continueReadingButton}
    </Pressable>
  );
};

export default ListView;

const styles = StyleSheet.create({
  badgeContainer: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  extensionIcon: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 44,
    width: 44,
  },
  listView: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderRadius: FOLIO_RADII.chip,
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  novelName: {
    flex: 1,
    flexWrap: 'wrap',
    fontSize: 15,
    fontWeight: '600',
    marginStart: 14,
    paddingEnd: 8,
  },
});
