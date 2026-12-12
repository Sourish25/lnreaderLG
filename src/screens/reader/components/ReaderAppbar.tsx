import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Animated, {
  Easing,
  ReduceMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { FolioSurface, IconButtonV2, Menu } from '@components/index';
import { bookmarkChapter } from '@database/queries/ChapterQueries';
import { useAppSettings } from '@hooks/persisted/useSettings';
import { getString } from '@i18n/translations';
import { useNovelLayout } from '@screens/novel/NovelContext';
import {
  FOLIO_RADII,
  FOLIO_SPRINGS,
  getFolioTokens,
} from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';
import { useChapterContext } from '../ChapterContext';
import { ReaderSearchResult } from '../types';
import ReaderSearchbar from './ReaderSearchbar';

interface ReaderAppbarProps {
  theme: ThemeColors;
  goBack: () => void;
  bookmarked: boolean;
  setBookmarked: React.Dispatch<React.SetStateAction<boolean>>;
  searchVisible: boolean;
  setSearchVisible: React.Dispatch<React.SetStateAction<boolean>>;
  searchText: string;
  setSearchText: (text: string) => void;
  searchResult: ReaderSearchResult;
  resetSearchResult: () => void;
  resetSearch: () => void;
  openInWebView: () => void;
  openInBrowser: () => void;
  shareChapter: () => void;
}

const fastOutSlowIn = Easing.bezier(0.4, 0.0, 0.2, 1.0);

const createEntering = (offset: number, instant: boolean) => () => {
  'worklet';
  const duration = instant ? 0 : 220;
  return {
    initialValues: {
      originY: -offset,
      opacity: 0,
    },
    animations: {
      originY: withTiming(0, {
        duration,
        easing: fastOutSlowIn,
        reduceMotion: ReduceMotion.System,
      }),
      opacity: withTiming(1, { duration: instant ? 0 : 150 }),
    },
  };
};

const createExiting = (offset: number, instant: boolean) => () => {
  'worklet';
  const duration = instant ? 0 : 200;
  return {
    initialValues: {
      originY: 0,
      opacity: 1,
    },
    animations: {
      originY: withTiming(-offset, {
        duration,
        easing: fastOutSlowIn,
        reduceMotion: ReduceMotion.System,
      }),
      opacity: withTiming(0, { duration: instant ? 0 : 140 }),
    },
  };
};

const ReaderAppbar = ({
  goBack,
  theme,
  bookmarked,
  setBookmarked,
  searchVisible,
  setSearchVisible,
  searchText,
  setSearchText,
  searchResult,
  resetSearchResult,
  resetSearch,
  openInWebView,
  openInBrowser,
  shareChapter,
}: ReaderAppbarProps) => {
  const { chapter, novel, refetch } = useChapterContext();
  const { statusBarHeight } = useNovelLayout();
  const { reduceAppAnimations = false, ePaperOptimizations = false } =
    useAppSettings();
  const instant = reduceAppAnimations || ePaperOptimizations;
  const tokens = useMemo(
    () => getFolioTokens(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  const [menuVisible, setMenuVisible] = useState(false);
  const searchFocus = useSharedValue(searchVisible ? 1 : 0);

  useEffect(() => {
    const target = searchVisible ? 1 : 0;
    searchFocus.value = instant
      ? target
      : withSpring(target, FOLIO_SPRINGS.press);
  }, [searchVisible, instant, searchFocus]);

  const runMenuAction = useCallback((action: () => void) => {
    setMenuVisible(false);
    action();
  }, []);

  const entering = useMemo(
    () => createEntering(statusBarHeight + 76, instant),
    [statusBarHeight, instant],
  );
  const exiting = useMemo(
    () => createExiting(statusBarHeight + 76, instant),
    [statusBarHeight, instant],
  );

  const menuItemStyle = useMemo(
    () => ({ backgroundColor: tokens.chromeElevated }),
    [tokens.chromeElevated],
  );
  const menuTitleStyle = useMemo(
    () => ({ color: theme.onSurface }),
    [theme.onSurface],
  );

  return (
    <Animated.View
      entering={entering}
      exiting={exiting}
      pointerEvents="box-none"
      style={[
        styles.container,
        {
          paddingTop: statusBarHeight + 6,
        },
      ]}
    >
      <FolioSurface
        theme={theme}
        variant="capsule"
        borderRadius={FOLIO_RADII.capsule}
        ePaper={ePaperOptimizations}
        focusProgress={searchFocus}
        style={styles.capsule}
        contentStyle={styles.capsuleContent}
      >
        <View style={styles.appbar}>
          <IconButtonV2
            accessibilityLabel={getString('common.back')}
            name="arrow-left"
            onPress={goBack}
            color={theme.onSurface}
            size={24}
            padding={10}
            theme={theme}
          />
          <View style={styles.content}>
            <Text
              style={[styles.title, { color: theme.onSurface }]}
              numberOfLines={1}
            >
              {novel.name}
            </Text>
            <Text
              style={[styles.subtitle, { color: theme.onSurfaceVariant }]}
              numberOfLines={1}
            >
              {chapter.name}
            </Text>
          </View>
          <IconButtonV2
            accessibilityLabel={
              searchVisible
                ? getString('common.close')
                : getString('common.search')
            }
            name={searchVisible ? 'close' : 'magnify'}
            size={22}
            padding={11}
            onPress={() => setSearchVisible(current => !current)}
            color={searchVisible ? theme.primary : theme.onSurface}
            theme={theme}
          />
          <IconButtonV2
            accessibilityLabel={getString('readerScreen.bookmarkChapterLabel')}
            name={bookmarked ? 'bookmark' : 'bookmark-outline'}
            size={22}
            padding={11}
            onPress={() => {
              bookmarkChapter(chapter.id).then(() =>
                setBookmarked(!bookmarked),
              );
            }}
            color={bookmarked ? theme.primary : theme.onSurface}
            theme={theme}
          />
          {!novel.isLocal ? (
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              contentStyle={menuItemStyle}
              anchor={
                <IconButtonV2
                  accessibilityLabel={getString('common.moreOptions')}
                  name="dots-vertical"
                  size={22}
                  padding={11}
                  onPress={() => setMenuVisible(true)}
                  color={theme.onSurface}
                  theme={theme}
                />
              }
            >
              <Menu.Item
                title={getString('webview.refresh')}
                style={menuItemStyle}
                titleStyle={menuTitleStyle}
                onPress={() => runMenuAction(refetch)}
              />
              <Menu.Item
                title={getString('webview.openInWebView')}
                style={menuItemStyle}
                titleStyle={menuTitleStyle}
                onPress={() => runMenuAction(openInWebView)}
              />
              <Menu.Item
                title={getString('webview.openInBrowser')}
                style={menuItemStyle}
                titleStyle={menuTitleStyle}
                onPress={() => runMenuAction(openInBrowser)}
              />
              <Menu.Item
                title={getString('webview.share')}
                style={menuItemStyle}
                titleStyle={menuTitleStyle}
                onPress={() => runMenuAction(shareChapter)}
              />
            </Menu>
          ) : null}
        </View>
        {searchVisible ? (
          <>
            <View
              style={[
                styles.searchDivider,
                { backgroundColor: tokens.inkHairline },
              ]}
            />
            <ReaderSearchbar
              theme={theme}
              searchText={searchText}
              setSearchText={setSearchText}
              searchResult={searchResult}
              resetSearchResult={resetSearchResult}
              resetSearch={resetSearch}
            />
          </>
        ) : null}
      </FolioSurface>
    </Animated.View>
  );
};

export default ReaderAppbar;

const styles = StyleSheet.create({
  appbar: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 56,
    paddingHorizontal: 6,
  },
  capsule: {
    alignSelf: 'center',
    maxWidth: 680,
    width: '100%',
  },
  capsuleContent: {
    flexDirection: 'column',
  },
  container: {
    left: 0,
    paddingHorizontal: 12,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  searchDivider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 14,
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '500',
    lineHeight: 16,
  },
  title: {
    fontSize: 15.5,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 20,
  },
});
