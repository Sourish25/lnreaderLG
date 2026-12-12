import { useEffect, useMemo, useState } from 'react';
import { FlatList, View, Text, StyleSheet } from 'react-native';
import { FAB, ProgressBar, Appbar as MaterialAppbar } from 'react-native-paper';

import { useAppSettings, useTheme } from '@hooks/persisted';

import { showToast } from '../../utils/showToast';
import { getString } from '@i18n/translations';
import {
  Appbar,
  ConfirmationDialog,
  EmptyView,
  IconButtonV2,
  Menu,
  SafeAreaView,
} from '@components';
import { TaskQueueScreenProps } from '@navigators/types';
import {
  backgroundTasks,
  QueuedBackgroundTask,
} from '@services/backgroundTasks';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBackgroundTaskQueue } from '@hooks/persisted/useBackgroundTasks';

const DownloadQueue = ({ navigation }: TaskQueueScreenProps) => {
  const theme = useTheme();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const { bottom, right } = useSafeAreaInsets();
  const taskQueue = useBackgroundTaskQueue();
  const [isRunning, setIsRunning] = useState(backgroundTasks.isRunning);
  const [visible, setVisible] = useState(false);
  const [taskToCancel, setTaskToCancel] = useState<QueuedBackgroundTask>();
  const openMenu = () => setVisible(true);
  const closeMenu = () => setVisible(false);
  useEffect(() => {
    if (taskQueue?.length === 0) {
      // oxlint-disable-next-line react/set-state-in-effect
      setIsRunning(false);
    }
  }, [taskQueue]);

  return (
    <SafeAreaView excludeTop>
      <Appbar
        title={'Task Queue'}
        handleGoBack={navigation.goBack}
        theme={theme}
      >
        <Menu
          visible={visible}
          onDismiss={closeMenu}
          anchor={
            taskQueue?.length ? (
              <MaterialAppbar.Action
                icon="dots-vertical"
                iconColor={theme.onSurface}
                onPress={openMenu}
              />
            ) : null
          }
        >
          <Menu.Item
            onPress={() => {
              backgroundTasks.cancelAll();
              setIsRunning(false);
              showToast(getString('downloadScreen.cancelled'));
              closeMenu();
            }}
            title={getString('downloadScreen.cancelDownloads')}
            titleStyle={{ color: theme.onSurface }}
          />
        </Menu>
      </Appbar>

      <FlatList
        contentContainerStyle={styles.listContent}
        keyExtractor={item => item.id}
        data={taskQueue || []}
        renderItem={({ item }) => (
          <View
            style={[
              styles.taskCard,
              {
                backgroundColor: tokens.chromeSurface,
                borderColor: tokens.inkHairline,
              },
            ]}
          >
            <View style={styles.taskRow}>
              <View style={styles.taskDetails}>
                <Text style={[styles.taskName, { color: theme.onSurface }]}>
                  {item.meta.name}
                </Text>
                {item.meta.progressText ? (
                  <Text
                    style={[
                      styles.taskProgressText,
                      { color: theme.onSurfaceVariant },
                    ]}
                  >
                    {item.meta.progressText}
                  </Text>
                ) : null}
                <ProgressBar
                  indeterminate={
                    item.meta.isRunning && item.meta.progress === undefined
                  }
                  progress={item.meta.progress}
                  color={theme.primary}
                  style={[
                    {
                      backgroundColor: theme.surfaceVariant ?? theme.surface2,
                    },
                    styles.progressBar,
                  ]}
                />
              </View>
              <IconButtonV2
                accessibilityLabel={`${getString('common.cancel')} ${
                  item.meta.name
                }`}
                name="close"
                padding={10}
                onPress={() => setTaskToCancel(item)}
                theme={theme}
              />
            </View>
          </View>
        )}
        ListEmptyComponent={
          <EmptyView
            icon="(･o･;)"
            description={'No running tasks'}
            theme={theme}
          />
        }
      />
      {taskQueue && taskQueue.length > 0 ? (
        <FAB
          style={[
            styles.fab,
            {
              backgroundColor: theme.primary,
              borderColor: tokens.activePillRim,
              bottom,
              right,
              shadowColor: tokens.shadowColor,
            },
          ]}
          color={theme.onPrimary}
          label={
            isRunning ? getString('common.pause') : getString('common.resume')
          }
          uppercase={false}
          icon={isRunning ? 'pause' : 'play'}
          onPress={() => {
            if (isRunning) {
              backgroundTasks.pauseAll();
              setIsRunning(false);
            } else {
              backgroundTasks.resumeAll();
              setIsRunning(true);
            }
          }}
        />
      ) : null}
      <ConfirmationDialog
        title={getString('taskQueue.cancelTaskTitle')}
        message={getString('taskQueue.cancelTaskConfirmation', {
          task: taskToCancel?.meta.name ?? '',
        })}
        visible={taskToCancel !== undefined}
        confirmLabel={getString('taskQueue.cancelTaskAction')}
        cancelLabel={getString('taskQueue.keepTaskAction')}
        onDismiss={() => setTaskToCancel(undefined)}
        onConfirm={() =>
          taskToCancel ? backgroundTasks.cancel(taskToCancel.id) : undefined
        }
      />
    </SafeAreaView>
  );
};

export default DownloadQueue;

const styles = StyleSheet.create({
  fab: {
    borderRadius: FOLIO_RADII.card,
    borderWidth: 1,
    bottom: 16,
    elevation: 6,
    margin: 16,
    position: 'absolute',
    right: 0,
  },
  listContent: {
    alignSelf: 'center',
    flexGrow: 1,
    maxWidth: 840,
    paddingBottom: 100,
    paddingTop: 4,
    width: '100%',
  },
  progressBar: {
    borderRadius: FOLIO_RADII.pill,
    height: 6,
    marginTop: 10,
  },
  taskCard: {
    borderRadius: FOLIO_RADII.card,
    borderWidth: 1,
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  taskDetails: { flex: 1 },
  taskName: {
    fontSize: 15,
    fontWeight: '600',
  },
  taskProgressText: {
    fontSize: 13,
    marginTop: 2,
  },
  taskRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
});
