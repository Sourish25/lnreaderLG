import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import Animated, {
  Easing,
  ReduceMotion,
  withTiming,
} from 'react-native-reanimated';

import { FolioSurface } from '@components/index';
import { useTheme } from '@hooks/persisted';
import { useAppSettings } from '@hooks/persisted/useSettings';
import { getString } from '@i18n/translations';
import { useNovelLayout } from '@screens/novel/NovelContext';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { useChapterContext } from '../ChapterContext';

interface ChapterFooterProps {
  openReaderSheet: () => void;
  scrollToStart: () => void;
  openDrawer: () => void;
}

const fastOutSlowIn = Easing.bezier(0.4, 0.0, 0.2, 1.0);

const createEntering =
  (navigationBarHeight: number, instant: boolean) => () => {
    'worklet';
    const duration = instant ? 0 : 220;
    return {
      initialValues: {
        transform: [{ translateY: 76 + navigationBarHeight }],
        opacity: 0,
      },
      animations: {
        transform: [
          {
            translateY: withTiming(0, {
              duration,
              easing: fastOutSlowIn,
              reduceMotion: ReduceMotion.System,
            }),
          },
        ],
        opacity: withTiming(1, { duration: instant ? 0 : 150 }),
      },
    };
  };

const createExiting = (navigationBarHeight: number, instant: boolean) => () => {
  'worklet';
  const duration = instant ? 0 : 200;
  return {
    initialValues: {
      transform: [{ translateY: 0 }],
      opacity: 1,
    },
    animations: {
      transform: [
        {
          translateY: withTiming(76 + navigationBarHeight, {
            duration,
            easing: fastOutSlowIn,
            reduceMotion: ReduceMotion.System,
          }),
        },
      ],
      opacity: withTiming(0, { duration: instant ? 0 : 140 }),
    },
  };
};

const ChapterFooter = ({
  openReaderSheet,
  scrollToStart,
  openDrawer,
}: ChapterFooterProps) => {
  const { nextChapter, prevChapter, navigateChapter } = useChapterContext();
  const theme = useTheme();
  const { navigationBarHeight } = useNovelLayout();
  const { reduceAppAnimations = false, ePaperOptimizations = false } =
    useAppSettings();
  const instant = reduceAppAnimations || ePaperOptimizations;
  const tokens = useMemo(
    () => getFolioTokens(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  const rippleConfig = useMemo(
    () => ({
      color: theme.rippleColor,
      borderless: true,
      radius: 26,
    }),
    [theme.rippleColor],
  );

  const entering = useMemo(
    () => createEntering(navigationBarHeight, instant),
    [navigationBarHeight, instant],
  );
  const exiting = useMemo(
    () => createExiting(navigationBarHeight, instant),
    [navigationBarHeight, instant],
  );

  return (
    <Animated.View
      entering={entering}
      exiting={exiting}
      pointerEvents="box-none"
      style={[
        styles.footer,
        {
          bottom: Math.max(navigationBarHeight, 8) + 8,
        },
      ]}
    >
      <FolioSurface
        theme={theme}
        variant="dock"
        borderRadius={FOLIO_RADII.dock}
        ePaper={ePaperOptimizations}
        style={styles.dockOuter}
        contentStyle={styles.buttonsContainer}
      >
        <Pressable
          accessibilityLabel={getString('readerScreen.previousChapterLabel')}
          accessibilityRole="button"
          accessibilityState={{ disabled: !prevChapter }}
          android_ripple={rippleConfig}
          disabled={!prevChapter}
          style={styles.buttonStyles}
          onPress={() => navigateChapter('PREV')}
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={26}
            color={prevChapter ? theme.onSurface : theme.onSurfaceDisabled}
            style={!prevChapter ? styles.disabledIcon : undefined}
          />
        </Pressable>

        <Pressable
          accessibilityLabel={getString('readerScreen.drawer.scrollToTop')}
          accessibilityRole="button"
          android_ripple={rippleConfig}
          style={styles.buttonStyles}
          onPress={scrollToStart}
        >
          <MaterialCommunityIcons
            name="arrow-collapse-up"
            size={22}
            color={theme.onSurface}
          />
        </Pressable>

        <Pressable
          accessibilityLabel={getString('common.chapters')}
          accessibilityRole="button"
          android_ripple={rippleConfig}
          style={styles.buttonStyles}
          onPress={openDrawer}
        >
          <View
            style={[
              styles.centerPill,
              {
                backgroundColor: tokens.activePillTop,
                borderColor: tokens.activePillRim,
              },
            ]}
          >
            <MaterialCommunityIcons
              name="format-list-bulleted"
              size={22}
              color={theme.onSecondaryContainer}
            />
          </View>
        </Pressable>

        <Pressable
          accessibilityLabel={getString('common.settings')}
          accessibilityRole="button"
          android_ripple={rippleConfig}
          style={styles.buttonStyles}
          onPress={openReaderSheet}
        >
          <MaterialCommunityIcons
            name="cog-outline"
            size={22}
            color={theme.onSurface}
          />
        </Pressable>

        <Pressable
          accessibilityLabel={getString('readerScreen.nextChapterLabel')}
          accessibilityRole="button"
          accessibilityState={{ disabled: !nextChapter }}
          android_ripple={rippleConfig}
          disabled={!nextChapter}
          style={styles.buttonStyles}
          onPress={() => navigateChapter('NEXT')}
        >
          <MaterialCommunityIcons
            name="chevron-right"
            size={26}
            color={nextChapter ? theme.onSurface : theme.onSurfaceDisabled}
            style={!nextChapter ? styles.disabledIcon : undefined}
          />
        </Pressable>
      </FolioSurface>
    </Animated.View>
  );
};

export default React.memo(ChapterFooter);

const styles = StyleSheet.create({
  buttonStyles: {
    alignItems: 'center',
    flex: 1,
    height: '100%',
    justifyContent: 'center',
  },
  buttonsContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 8,
  },
  centerPill: {
    alignItems: 'center',
    borderRadius: FOLIO_RADII.pill,
    borderWidth: StyleSheet.hairlineWidth,
    height: 40,
    justifyContent: 'center',
    width: 54,
  },
  disabledIcon: {
    opacity: 0.4,
  },
  dockOuter: {
    alignSelf: 'center',
    height: 58,
    maxWidth: 680,
    width: '100%',
  },
  footer: {
    left: 16,
    position: 'absolute',
    right: 16,
    zIndex: 1,
  },
});
