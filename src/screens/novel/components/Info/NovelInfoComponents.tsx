import React, { memo, useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View, Pressable } from 'react-native';
import { ImageBackground, type ImageSource } from 'expo-image';
import color from 'color';
import { IconButton, Portal } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Chip, NovelCoverImage } from '../../../../components';
import { isMissingNovelCover } from '../../../../components/NovelCoverImage';
import { ThemeColors } from '@theme/types';
import { getString } from '@i18n/translations';
import { FOLIO_RADII } from '@theme/folioDesignSystem';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { parseGenres } from '../../utils/genres';
import { useBackHandler } from '@hooks/common/useBackHandler';
import { useAppSettings } from '@hooks/persisted/useSettings';

interface CoverImageProps {
  children: React.ReactNode;
  source: ImageSource;
  theme: ThemeColors;
  hideBackdrop: boolean;
}

interface NovelThumbnailProps {
  // Stable per novel so a cover URL swap (browse thumbnail -> details cover)
  // cross-fades instead of expo-image blanking the view first.
  recyclingKey: string;
  source: ImageSource;
  theme: ThemeColors;
  setCustomNovelCover: () => void | Promise<void>;
  saveNovelCover: () => void | Promise<void>;
}

interface NovelTitleProps {
  theme: ThemeColors;
  children: React.ReactNode;
  onLongPress: () => void;
  onPress: () => void;
}

const NovelInfoContainer = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.novelInfoContainer}>{children}</View>
);

const CoverImage = memo(
  ({ children, source, theme, hideBackdrop }: CoverImageProps) => {
    const [failedUri, setFailedUri] = useState<string>();
    const { reduceAppAnimations = false } = useAppSettings();
    const overlayBg = useMemo(
      () =>
        color(theme.background)
          .alpha(theme.isDark ? 0.56 : 0.62)
          .string(),
      [theme.background, theme.isDark],
    );
    const overlayStyle = useMemo(
      () => [{ backgroundColor: overlayBg }, styles.flex1],
      [overlayBg],
    );
    const accentWashColors = useMemo(
      () =>
        [
          color(theme.primary ?? theme.background)
            .alpha(theme.isDark ? 0.14 : 0.08)
            .string(),
          'rgba(0,0,0,0)',
        ] as const,
      [theme.background, theme.isDark, theme.primary],
    );
    const gradientColors = useMemo(
      () =>
        [
          color(theme.background).alpha(0.12).string(),
          theme.background,
        ] as const,
      [theme.background],
    );

    if (hideBackdrop) {
      return (
        <View>
          <LinearGradient
            colors={accentWashColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.9, y: 1 }}
          >
            {children}
          </LinearGradient>
        </View>
      );
    }

    const showPlaceholder =
      isMissingNovelCover(source.uri) || failedUri === source.uri;
    const content = (
      <View style={overlayStyle}>
        <LinearGradient
          colors={accentWashColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.85, y: 0.85 }}
          style={styles.flex1}
        >
          {!showPlaceholder ? (
            <LinearGradient
              colors={gradientColors}
              locations={GRADIENT_LOCATIONS}
              style={styles.linearGradient}
            >
              {children}
            </LinearGradient>
          ) : (
            children
          )}
        </LinearGradient>
      </View>
    );

    if (showPlaceholder) {
      return (
        <View
          style={[styles.coverImage, { backgroundColor: theme.background }]}
        >
          {content}
        </View>
      );
    }

    return (
      <ImageBackground
        cachePolicy="memory-disk"
        contentFit="cover"
        onError={() => setFailedUri(source.uri)}
        source={source}
        style={styles.coverImage}
        transition={reduceAppAnimations ? 0 : 150}
      >
        {content}
      </ImageBackground>
    );
  },
);

const GRADIENT_LOCATIONS = [0, 1] as const;

const NovelThumbnail = ({
  recyclingKey,
  source,
  theme,
  setCustomNovelCover,
  saveNovelCover,
}: NovelThumbnailProps) => {
  const [expanded, setExpanded] = useState(false);
  const { top, right } = useSafeAreaInsets();
  const requestInit = useMemo(
    () => (source.headers ? { headers: source.headers } : undefined),
    [source.headers],
  );

  useBackHandler(() => {
    if (!expanded) {
      return false;
    }

    setExpanded(false);
    return true;
  });

  return (
    <Pressable
      onPress={() => setExpanded(!expanded)}
      style={styles.novelThumbnailContainer}
    >
      {!expanded ? (
        <NovelCoverImage
          uri={source.uri}
          recyclingKey={recyclingKey}
          requestInit={requestInit}
          theme={theme}
          iconSize={36}
          style={styles.novelThumbnail}
        />
      ) : (
        <Portal>
          <IconButton
            icon="content-save"
            style={[
              styles.absoluteIcon,
              styles.zIndex,
              styles.expandedCoverAction,
              { top: top + 6, right: right + 6 },
            ]}
            containerColor="rgba(0,0,0,0.55)"
            iconColor="#FFFFFF"
            accessibilityLabel={getString('common.save')}
            onPress={saveNovelCover}
          />
          <IconButton
            icon="pencil-outline"
            style={[
              styles.absoluteIcon,
              styles.zIndex,
              styles.expandedCoverAction,
              { top: top + 6, right: right + 60 },
            ]}
            containerColor="rgba(0,0,0,0.55)"
            iconColor="#FFFFFF"
            accessibilityLabel={getString('novelScreen.edit.cover')}
            onPress={setCustomNovelCover}
          />
          <Pressable
            style={[styles.expandedOverlay]}
            onPress={() => setExpanded(false)}
          >
            <NovelCoverImage
              uri={source.uri}
              requestInit={requestInit}
              theme={theme}
              iconSize={64}
              contentFit="contain"
              style={styles.flex1}
            />
          </Pressable>
        </Portal>
      )}
    </Pressable>
  );
};

const NovelTitle = ({
  theme,
  children,
  onLongPress,
  onPress,
}: NovelTitleProps) => (
  <Text
    onLongPress={onLongPress}
    onPress={onPress}
    style={[{ color: theme.onBackground }, styles.novelTitle]}
    numberOfLines={4}
  >
    {children}
  </Text>
);

const NovelInfo = ({
  theme,
  children,
}: {
  theme: ThemeColors;
  children: React.ReactNode;
}) => (
  <Text
    style={[{ color: theme.onSurfaceVariant }, styles.novelInfo]}
    numberOfLines={1}
  >
    {children}
  </Text>
);

const FollowButton = ({
  theme,
  onPress,
  followed,
}: {
  theme: ThemeColors;
  onPress: () => void;
  followed: boolean;
}) => (
  <View style={styles.followButtonContainer}>
    <Pressable
      android_ripple={{
        color: theme.rippleColor,
        borderless: false,
      }}
      onPress={onPress}
      style={styles.followButtonPressable}
    >
      <IconButton
        icon={followed ? 'heart' : 'heart-outline'}
        iconColor={followed ? theme.primary : theme.onSurfaceVariant}
        size={24}
        style={styles.iconButton}
      />
      <Text
        style={[
          { color: followed ? theme.primary : theme.onSurfaceVariant },
          styles.followButtonText,
        ]}
      >
        {followed
          ? getString('novelScreen.inLibaray')
          : getString('novelScreen.addToLibaray')}
      </Text>
    </Pressable>
  </View>
);

const TrackerButton = ({
  theme,
  isTracked,
  onPress,
}: {
  theme: ThemeColors;
  onPress: () => void;
  isTracked: boolean;
}) => (
  <View style={styles.followButtonContainer}>
    <Pressable
      android_ripple={{
        color: theme.rippleColor,
        borderless: false,
      }}
      onPress={onPress}
      style={styles.followButtonPressable}
    >
      <IconButton
        icon={isTracked ? 'check' : 'sync'}
        iconColor={isTracked ? theme.primary : theme.onSurfaceVariant}
        size={24}
        style={styles.iconButton}
      />
      <Text
        style={[
          { color: isTracked ? theme.primary : theme.onSurfaceVariant },
          styles.followButtonText,
        ]}
      >
        {isTracked
          ? getString('novelScreen.tracked')
          : getString('novelScreen.tracking')}
      </Text>
    </Pressable>
  </View>
);

const genreKeyExtractor = (_item: string, index: number) => 'genre' + index;

interface NovelGenresProps {
  theme: ThemeColors;
  genres?: string | null;
}

const NovelGenres = memo(({ theme, genres }: NovelGenresProps) => {
  const data = useMemo(() => parseGenres(genres), [genres]);
  const renderGenre = useCallback(
    ({ item }: { item: string }) => <Chip label={item} theme={theme} />,
    [theme],
  );

  return (
    <FlatList
      contentContainerStyle={styles.genreContainer}
      horizontal
      data={data}
      keyExtractor={genreKeyExtractor}
      renderItem={renderGenre}
      showsHorizontalScrollIndicator={false}
      style={styles.genreList}
    />
  );
});

export {
  NovelInfoContainer,
  CoverImage,
  NovelThumbnail,
  NovelTitle,
  NovelInfo,
  FollowButton,
  TrackerButton,
  NovelGenres,
};

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  coverImage: {},
  absoluteIcon: {
    position: 'absolute',
  },
  expandedCoverAction: {
    borderRadius: 22,
    height: 44,
    width: 44,
  },
  expandedOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  followButtonContainer: {
    borderRadius: FOLIO_RADII.button,
    overflow: 'hidden',
    flex: 1,
  },
  followButtonPressable: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 44,
    paddingBottom: 8,
  },
  followButtonText: {
    fontSize: 12,
  },
  iconButton: {
    margin: 0,
  },
  genreContainer: {
    paddingBottom: 4,
    paddingHorizontal: 16,
  },
  genreList: {
    alignSelf: 'center',
    maxWidth: 840,
    width: '100%',
  },
  linearGradient: {
    flex: 1,
  },
  novelInfo: {
    fontSize: 14,
  },
  novelInfoContainer: {
    alignSelf: 'center',
    flexDirection: 'row',
    maxWidth: 840,
    paddingBottom: 4,
    paddingHorizontal: 16,
    paddingTop: 120,
    width: '100%',
  },
  novelThumbnail: {
    borderColor: 'rgba(128,128,128,0.28)',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    height: 150,
    width: 100,
  },
  novelThumbnailContainer: {
    borderRadius: 12,
    elevation: 8,
    height: 150,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    width: 100,
  },
  novelTitle: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.3,
    lineHeight: 26,
    marginBottom: 4,
  },
  zIndex: { zIndex: 10 },
});
