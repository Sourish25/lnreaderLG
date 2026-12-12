import React, { memo, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';

import { NovelInfo } from '@database/types';
import { useNavigation } from '@react-navigation/native';
import { useBoolean } from '@hooks';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { FolioSurfaceTokens, ThemeColors } from '@theme/types';
import { getString } from '@i18n/translations';
import SetCategoryModal from '../SetCategoriesModal';
import { NovelScreenProps } from '@navigators/types';
import { useAppSettings, useTrackedNovel, useTracker } from '@hooks/persisted';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { MaterialDesignIconName } from '@type/icon';
import { useNovelAction } from '@screens/novel/NovelContext';
import { useLibraryActions } from '@components/Context/LibraryContext';
import {
  daysUntilNextUpdate,
  toLocalDay,
} from '@services/updates/releaseSchedule';
import { setNovelFetchInterval } from '@services/updates/novelSchedule';
import NextUpdateDialog from './NextUpdateDialog';

const NButton = ({
  onPress,
  onLongPress,
  icon,
  label,
  isActive = false,
  theme,
  tokens,
  animationsEnabled,
}: {
  onPress: () => void;
  onLongPress?: () => void;
  icon: MaterialDesignIconName;
  label: string;
  isActive?: boolean;
  theme: ThemeColors;
  tokens: FolioSurfaceTokens;
  animationsEnabled: boolean;
}) => {
  const slotStyle = isActive
    ? {
        backgroundColor: tokens.activePillTop,
        borderColor: tokens.activePillRim,
      }
    : {
        backgroundColor: tokens.chromeSurface,
        borderColor: tokens.inkHairline,
      };
  const contentColor = isActive
    ? theme.onSecondaryContainer
    : theme.onSurfaceVariant;

  return (
    <Animated.View
      entering={animationsEnabled ? ZoomIn.duration(150) : undefined}
      exiting={animationsEnabled ? ZoomOut.duration(150) : undefined}
      collapsable={false}
      style={[styles.buttonContainer, slotStyle]}
    >
      <Pressable
        android_ripple={{ color: theme.rippleColor }}
        onPress={onPress}
        onLongPress={onLongPress}
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
        ]}
      >
        <MaterialCommunityIcons name={icon} color={contentColor} size={22} />
        <Text
          numberOfLines={1}
          style={[
            styles.buttonLabel,
            { color: contentColor },
            isActive && styles.buttonLabelActive,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
};
const Button = memo(NButton);

interface NovelScreenButtonGroupProps {
  novel: NovelInfo | (Omit<NovelInfo, 'id'> & { id: 'NO_ID' });
  theme: ThemeColors;
  handleTrackerSheet: () => void;
  handleFollowNovel: () => void;
}

const NovelScreenButtonGroup: React.FC<NovelScreenButtonGroupProps> = ({
  novel,
  handleTrackerSheet,
  handleFollowNovel,
  theme,
}) => {
  const { inLibrary, isLocal } = novel;
  const { navigate } = useNavigation<NovelScreenProps['navigation']>();
  const { ePaperOptimizations = false, reduceAppAnimations = false } =
    useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const animationsEnabled = !reduceAppAnimations && !ePaperOptimizations;
  const { tracker } = useTracker();
  const { trackedNovel } = useTrackedNovel(novel.id);
  const setNovel = useNovelAction('setNovel');
  const { refetchLibrary } = useLibraryActions();

  const handleOpenWebView = async () => {
    navigate('WebviewScreen', {
      name: novel.name,
      url: novel.path,
      pluginId: novel.pluginId,
      isNovel: true,
    });
  };
  const handleMigrateNovel = () =>
    novel.id !== 'NO_ID' &&
    navigate('MigrateNovel', {
      novel: novel,
    });
  const handleCategoriesUpdated = async () => {
    if (!novel.inLibrary && novel.id !== 'NO_ID') {
      setNovel({ ...novel, inLibrary: true });
    }
    await refetchLibrary();
  };

  const {
    value: setCategoryModalVisible,
    setTrue: showSetCategoryModal,
    setFalse: closeSetCategoryModal,
  } = useBoolean();
  const nextUpdateDialog = useBoolean();

  const [todayLocalDay] = useState(() => toLocalDay(new Date()));
  const showNextUpdate = inLibrary && !isLocal;
  const fetchInterval = novel.fetchInterval ?? 0;
  const daysUntilUpdate = showNextUpdate
    ? daysUntilNextUpdate(novel, todayLocalDay)
    : null;
  let nextUpdateLabel = getString('novelScreen.nextUpdate.notApplicable');
  if (daysUntilUpdate === 0) {
    nextUpdateLabel = getString('novelScreen.nextUpdate.soon');
  } else if (daysUntilUpdate !== null) {
    nextUpdateLabel = getString('time.days', { count: daysUntilUpdate });
  }
  const handleIntervalChange = async (days: number) => {
    if (novel.id === 'NO_ID') return;
    const schedule = await setNovelFetchInterval(novel.id, days);
    if (schedule) {
      setNovel({ ...novel, ...schedule });
    }
  };

  return (
    <>
      <View style={styles.buttonGroupContainer}>
        <Button
          theme={theme}
          tokens={tokens}
          animationsEnabled={animationsEnabled}
          onPress={handleFollowNovel}
          onLongPress={showSetCategoryModal}
          icon={inLibrary ? 'heart' : 'heart-outline'}
          label={getString(
            inLibrary ? 'novelScreen.inLibaray' : 'novelScreen.addToLibaray',
          )}
          isActive={Boolean(inLibrary)}
        />
        {showNextUpdate ? (
          <Button
            theme={theme}
            tokens={tokens}
            animationsEnabled={animationsEnabled}
            onPress={nextUpdateDialog.setTrue}
            icon="timer-sand-empty"
            label={nextUpdateLabel}
            isActive={fetchInterval < 0}
          />
        ) : null}
        {tracker ? (
          <Button
            theme={theme}
            tokens={tokens}
            animationsEnabled={animationsEnabled}
            onPress={handleTrackerSheet}
            icon={trackedNovel ? 'check' : 'sync'}
            label={
              trackedNovel
                ? getString('novelScreen.tracked')
                : getString('novelScreen.tracking')
            }
            isActive={Boolean(trackedNovel)}
          />
        ) : null}
        {inLibrary && !isLocal ? (
          <Button
            theme={theme}
            tokens={tokens}
            animationsEnabled={animationsEnabled}
            onPress={handleMigrateNovel}
            icon="swap-vertical-variant"
            label={getString('novelScreen.migrate')}
          />
        ) : null}
        {!isLocal ? (
          <Button
            theme={theme}
            tokens={tokens}
            animationsEnabled={animationsEnabled}
            onPress={handleOpenWebView}
            icon="earth"
            label={'WebView'}
          />
        ) : null}
      </View>
      {showNextUpdate && nextUpdateDialog.value ? (
        <NextUpdateDialog
          visible
          onDismiss={nextUpdateDialog.setFalse}
          daysUntilUpdate={daysUntilUpdate}
          fetchInterval={fetchInterval}
          onIntervalChange={handleIntervalChange}
        />
      ) : null}
      {novel.id !== 'NO_ID' && setCategoryModalVisible ? (
        <SetCategoryModal
          novelIds={[novel.id]}
          closeModal={closeSetCategoryModal}
          onSuccess={handleCategoriesUpdated}
          visible
        />
      ) : null}
    </>
  );
};

export default memo(NovelScreenButtonGroup);

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 4,
    paddingVertical: 10,
  },
  buttonContainer: {
    borderRadius: FOLIO_RADII.button,
    borderWidth: 1,
    flex: 1,
    overflow: 'hidden',
  },
  buttonGroupContainer: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    maxWidth: 840,
    paddingBottom: 4,
    paddingHorizontal: 16,
    paddingTop: 10,
    width: '100%',
  },
  buttonLabel: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  buttonLabelActive: {
    fontWeight: '600',
  },
  buttonPressed: {
    opacity: 0.78,
  },
});
