import React, { memo, useCallback, useMemo, useState } from 'react';
import { getString } from '@i18n/translations';
import { Appbar } from 'react-native-paper';
import { Menu as DefaultMenu } from '@components';
import { useAppSettings } from '@hooks/persisted/useSettings';
import { ThemeColors } from '@theme/types';
import Animated, {
  SharedValue,
  SlideOutUp,
  interpolateColor,
  useAnimatedStyle,
} from 'react-native-reanimated';
import ExportNovelAsEpubButton from './ExportNovelAsEpubButton';
import { NovelInfo } from '@database/types';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { MaterialDesignIconName } from '@type/icon';
import { NOVEL_APPBAR_HEIGHT } from '../novelLayout';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';

const NovelAppbarAction = memo(
  ({
    icon,
    onPress,
    theme,
    style,
    size = 24,
  }: {
    icon: MaterialDesignIconName;
    onPress: () => void;
    theme: ThemeColors;
    style?: StyleProp<ViewStyle>;
    size?: number;
  }) => {
    const appbarTheme = useMemo(() => ({ colors: theme }), [theme]);
    return (
      <Appbar.Action
        theme={appbarTheme}
        icon={icon}
        onPress={onPress}
        style={style}
        size={size}
      />
    );
  },
);

const Menu = React.memo(
  ({
    visible,
    onDismiss,
    anchor,
    items,
    theme,
  }: {
    visible: boolean;
    onDismiss: () => void;
    anchor: React.ReactNode;
    theme: ThemeColors;
    items: { label: string; onPress: () => void }[];
  }) => {
    const { ePaperOptimizations = false } = useAppSettings();
    const tokens = useMemo(
      () => getFolioTokens(theme, ePaperOptimizations),
      [theme, ePaperOptimizations],
    );
    const contentStyle = useMemo(
      () => ({
        backgroundColor: tokens.chromeElevated,
        borderColor: tokens.rimTop,
        borderRadius: FOLIO_RADII.button,
        borderWidth: 1,
      }),
      [tokens.chromeElevated, tokens.rimTop],
    );
    const itemStyle = useMemo(() => ({ backgroundColor: 'transparent' }), []);
    const titleStyle = useMemo(
      () => ({ color: theme.onSurface }),
      [theme.onSurface],
    );

    return (
      <DefaultMenu
        visible={visible}
        onDismiss={onDismiss}
        anchor={anchor}
        contentStyle={contentStyle}
      >
        {items.map((item, index) => (
          <DefaultMenu.Item
            key={index + item.label}
            title={item.label}
            style={itemStyle}
            titleStyle={titleStyle}
            onPress={() => {
              onDismiss();
              item.onPress();
            }}
          />
        ))}
      </DefaultMenu>
    );
  },
);

const NovelAppbar = ({
  novel,
  theme,
  isLocal,
  downloadChapters,
  deleteChapters,
  showEditInfoModal,
  downloadCustomChapterModal,
  setCustomNovelCover,
  goBack,
  shareNovel,
  refreshNovel,
  editCategories,
  showJumpToChapterModal,
  headerOpacity,
  hideActions = false,
}: {
  novel: NovelInfo | undefined;
  theme: ThemeColors;
  isLocal: boolean | undefined;
  downloadChapters: (amount: number | 'all' | 'unread') => void;
  deleteChapters: () => void;
  showEditInfoModal: React.Dispatch<React.SetStateAction<boolean>>;
  downloadCustomChapterModal: () => void;
  setCustomNovelCover: () => Promise<void>;
  goBack: () => void;
  shareNovel: () => void;
  refreshNovel: () => void;
  editCategories: () => void;
  showJumpToChapterModal: (arg: boolean) => void;
  headerOpacity: SharedValue<number>;
  hideActions?: boolean;
}) => {
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const solidBg = tokens.chromeSurface;
  const hairline = tokens.inkHairline;
  const pillBg = tokens.chromeElevated;
  const pillBorder = tokens.rimTop;

  const headerOpacityStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      headerOpacity.value,
      [0, 1],
      ['transparent', solidBg],
    );
    const borderBottomColor = interpolateColor(
      headerOpacity.value,
      [0.35, 1],
      ['transparent', hairline],
    );
    return {
      backgroundColor,
      borderBottomColor,
    };
  });

  const pillBackdropStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      headerOpacity.value,
      [0, 0.85],
      [pillBg, 'transparent'],
    );
    const borderColor = interpolateColor(
      headerOpacity.value,
      [0, 0.85],
      [pillBorder, 'transparent'],
    );
    return {
      backgroundColor,
      borderColor,
    };
  });

  const [downloadMenu, showDownloadMenu] = useState(false);
  const [extraMenu, showExtraMenu] = useState(false);

  const appbarTheme = useMemo(() => ({ colors: theme }), [theme]);

  const renderExportIcon = useCallback(
    (onPress: () => void) => (
      <NovelAppbarAction
        theme={theme}
        icon="file-export-outline"
        onPress={onPress}
      />
    ),
    [theme],
  );

  const downloadMenuItems = useMemo(() => {
    return [
      {
        label: getString('novelScreen.download.next'),
        onPress: () => downloadChapters(1),
      },
      {
        label: getString('novelScreen.download.next5'),
        onPress: () => downloadChapters(5),
      },
      {
        label: getString('novelScreen.download.next10'),
        onPress: () => downloadChapters(10),
      },
      {
        label: getString('novelScreen.download.custom'),
        onPress: () => downloadCustomChapterModal(),
      },
      {
        label: getString('novelScreen.download.unread'),
        onPress: () => downloadChapters('unread'),
      },
      {
        label: getString('common.all'),
        onPress: () => downloadChapters('all'),
      },
      {
        label: getString('novelScreen.download.delete'),
        onPress: () => deleteChapters(),
      },
    ];
  }, [deleteChapters, downloadChapters, downloadCustomChapterModal]);

  const extraMenuItems = useMemo(() => {
    const items = [];

    if (!isLocal) {
      items.push({
        label: getString('webview.refresh'),
        onPress: refreshNovel,
      });
    }

    if (novel?.inLibrary) {
      items.push({
        label: getString('categories.header'),
        onPress: editCategories,
      });
    }

    items.push(
      {
        label: getString('webview.share'),
        onPress: shareNovel,
      },
      {
        label: getString('novelScreen.edit.info'),
        onPress: () => showEditInfoModal(true),
      },
      {
        label: getString('novelScreen.edit.cover'),
        onPress: () => setCustomNovelCover(),
      },
    );

    return items;
  }, [
    editCategories,
    isLocal,
    novel?.inLibrary,
    refreshNovel,
    setCustomNovelCover,
    shareNovel,
    showEditInfoModal,
  ]);

  const openDlMenu = useCallback(() => showDownloadMenu(true), []);
  const closeDlMenu = useCallback(() => showDownloadMenu(false), []);
  const openExtraMenu = useCallback(() => showExtraMenu(true), []);
  const closeExtraMenu = useCallback(() => showExtraMenu(false), []);

  const openJumpToChapter = useCallback(
    () => showJumpToChapterModal(true),
    [showJumpToChapterModal],
  );

  const headerTheme = useMemo(
    () => ({ colors: { ...theme, surface: 'transparent' } }),
    [theme],
  );

  return (
    <Animated.View
      exiting={SlideOutUp.duration(250)}
      style={[styles.container, headerOpacityStyle]}
    >
      <Appbar.Header style={styles.header} theme={headerTheme}>
        <Animated.View style={[styles.backPill, pillBackdropStyle]}>
          <Appbar.BackAction onPress={goBack} />
        </Animated.View>

        {hideActions ? null : (
          <Animated.View
            style={[styles.row, styles.actionGroupPill, pillBackdropStyle]}
          >
            <ExportNovelAsEpubButton
              novel={novel}
              renderIcon={renderExportIcon}
            />
            <NovelAppbarAction
              theme={theme}
              icon="book-search-outline"
              onPress={openJumpToChapter}
            />
            {!isLocal ? (
              <Menu
                theme={theme}
                visible={downloadMenu}
                onDismiss={closeDlMenu}
                anchor={
                  <Appbar.Action
                    theme={appbarTheme}
                    icon="download-outline"
                    onPress={openDlMenu}
                    size={26}
                  />
                }
                items={downloadMenuItems}
              />
            ) : null}
            <Menu
              visible={extraMenu}
              onDismiss={closeExtraMenu}
              anchor={
                <Appbar.Action
                  theme={appbarTheme}
                  icon="dots-vertical"
                  onPress={openExtraMenu}
                  size={24}
                />
              }
              theme={theme}
              items={extraMenuItems}
            />
          </Animated.View>
        )}
      </Appbar.Header>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  actionGroupPill: {
    borderRadius: FOLIO_RADII.pill,
    borderWidth: StyleSheet.hairlineWidth,
    end: 8,
    paddingHorizontal: 2,
  },
  backPill: {
    alignItems: 'center',
    borderRadius: FOLIO_RADII.pill,
    borderWidth: StyleSheet.hairlineWidth,
    height: 44,
    justifyContent: 'center',
    marginStart: 4,
    width: 44,
  },
  container: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  header: {
    height: NOVEL_APPBAR_HEIGHT,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    position: 'absolute',
    end: 0,
  },
});

export default memo(NovelAppbar);
