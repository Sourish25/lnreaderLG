import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { LegendListRenderItemProps } from '@legendapp/list/react-native';
import { AnimatedLegendList } from '@legendapp/list/reanimated';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';

import { Button, EmptyView, IconButtonV2 } from '@components';
import { FastScrollbar, useFastScrollMetrics } from '@components/FastScrollbar';
import {
  useAppSettings,
  useFailedRepositoryCount,
  useFilteredAvailablePlugins,
  useInstalledPlugins,
  usePluginActions,
} from '@hooks/persisted';
import { BrowseScreenProps } from '@navigators/types';
import { PluginItem } from '@plugins/types';
import { getString } from '@i18n/translations';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';
import { getLocaleLanguageName } from '@utils/constants/languages';
import { showToast } from '@utils/showToast';
import {
  buildPluginEntries,
  PluginEntry,
  PluginStatus,
} from '../utils/buildBrowseEntries';
import PluginsSkeletonLoading from '../loadingAnimation/PluginsSkeletonLoading';

interface PluginsTabProps {
  navigation: BrowseScreenProps['navigation'];
  searchText: string;
  theme: ThemeColors;
}

interface PluginRowProps {
  disabled: boolean;
  ePaper: boolean;
  onInstall: (plugin: PluginItem) => void;
  onOpenDetails: (plugin: PluginItem) => void;
  onOpenWebsite: (plugin: PluginItem) => void;
  onUpdate: (plugin: PluginItem) => void;
  plugin: PluginItem;
  status: PluginStatus;
  theme: ThemeColors;
}

const PluginRow = memo(
  ({
    disabled,
    ePaper,
    onInstall,
    onOpenDetails,
    onOpenWebsite,
    onUpdate,
    plugin,
    status,
    theme,
  }: PluginRowProps) => {
    const isInstalled = status !== 'available';
    const tokens = useMemo(
      () => getFolioTokens(theme ?? {}, ePaper),
      [theme, ePaper],
    );

    return (
      <View
        style={[styles.pluginRow, { borderBottomColor: tokens.inkHairline }]}
      >
        <Pressable
          accessibilityLabel={
            isInstalled
              ? getString('browseScreen.openPluginDetails', {
                  name: plugin.name,
                })
              : undefined
          }
          accessibilityRole={isInstalled ? 'button' : undefined}
          disabled={!isInstalled}
          style={styles.pluginRowAction}
          android_ripple={
            isInstalled ? { color: theme.rippleColor } : undefined
          }
          onPress={() => onOpenDetails(plugin)}
        />
        <View pointerEvents="none" style={styles.pluginMainContent}>
          <Image
            source={{ uri: plugin.iconUrl }}
            style={[
              styles.icon,
              {
                backgroundColor: theme.surfaceContainerHigh ?? theme.surface,
                borderColor: tokens.inkHairline,
              },
            ]}
          />
          <View style={styles.details}>
            <Text
              numberOfLines={1}
              style={[styles.name, { color: theme.onSurface }]}
            >
              {plugin.name}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.description, { color: theme.onSurfaceVariant }]}
            >
              {`${getLocaleLanguageName(plugin.lang)} · ${plugin.version}`}
            </Text>
          </View>
        </View>
        {status === 'available' ? (
          <IconButtonV2
            accessibilityLabel={getString('browseScreen.openWebsite', {
              name: plugin.name,
            })}
            name="earth"
            color={theme.onSurfaceVariant}
            padding={10}
            onPress={() => onOpenWebsite(plugin)}
            theme={theme}
          />
        ) : (
          <IconButtonV2
            accessibilityLabel={getString('browseScreen.openPluginSettings', {
              name: plugin.name,
            })}
            name="cog-outline"
            color={theme.onSurfaceVariant}
            padding={10}
            onPress={() => onOpenDetails(plugin)}
            theme={theme}
          />
        )}
        {status !== 'installed' ? (
          <IconButtonV2
            accessibilityLabel={
              status === 'available'
                ? getString('browseScreen.installPlugin', {
                    name: plugin.name,
                  })
                : getString('browseScreen.updatePlugin', {
                    name: plugin.name,
                  })
            }
            name="download-outline"
            color={theme.primary}
            disabled={disabled}
            padding={10}
            onPress={
              status === 'available'
                ? () => onInstall(plugin)
                : () => onUpdate(plugin)
            }
            theme={theme}
          />
        ) : null}
      </View>
    );
  },
);

const PluginsTabContent = memo(
  ({ navigation, searchText, theme }: PluginsTabProps) => {
    const installedPlugins = useInstalledPlugins();
    const availablePlugins = useFilteredAvailablePlugins();
    const { installPlugin, refreshPlugins, updatePlugin } = usePluginActions();
    const failedRepositoryCount = useFailedRepositoryCount();
    const { ePaperOptimizations = false } = useAppSettings();
    const tokens = useMemo(
      () => getFolioTokens(theme ?? {}, ePaperOptimizations),
      [theme, ePaperOptimizations],
    );
    const [refreshing, setRefreshing] = useState(false);
    const [pendingPluginIds, setPendingPluginIds] = useState<Set<string>>(
      () => new Set(),
    );

    const updatePendingState = useCallback(
      (pluginId: string, pending: boolean) => {
        setPendingPluginIds(current => {
          const updated = new Set(current);
          if (pending) {
            updated.add(pluginId);
          } else {
            updated.delete(pluginId);
          }
          return updated;
        });
      },
      [],
    );

    const install = useCallback(
      async (plugin: PluginItem) => {
        updatePendingState(plugin.id, true);
        try {
          await installPlugin(plugin);
          showToast(
            getString('browseScreen.installedPlugin', { name: plugin.name }),
          );
        } catch (error) {
          showToast(error instanceof Error ? error.message : String(error));
        } finally {
          updatePendingState(plugin.id, false);
        }
      },
      [installPlugin, updatePendingState],
    );

    const update = useCallback(
      async (plugin: PluginItem) => {
        updatePendingState(plugin.id, true);
        try {
          const version = await updatePlugin(plugin);
          showToast(getString('browseScreen.updatedTo', { version }));
        } catch (error) {
          showToast(error instanceof Error ? error.message : String(error));
        } finally {
          updatePendingState(plugin.id, false);
        }
      },
      [updatePendingState, updatePlugin],
    );

    const pluginsWithUpdates = useMemo(
      () => installedPlugins.filter(plugin => plugin.hasUpdate),
      [installedPlugins],
    );

    const updateAll = useCallback(async () => {
      await Promise.allSettled(pluginsWithUpdates.map(update));
    }, [pluginsWithUpdates, update]);

    const openDetails = useCallback(
      (plugin: PluginItem) =>
        navigation.navigate('PluginDetails', { pluginId: plugin.id }),
      [navigation],
    );

    const openWebsite = useCallback(
      (plugin: PluginItem) =>
        navigation.navigate('WebviewScreen', {
          name: plugin.name,
          url: plugin.site,
          pluginId: plugin.id,
        }),
      [navigation],
    );

    const entries = useMemo(
      () =>
        buildPluginEntries({
          availablePlugins,
          installedPlugins,
          searchText,
        }),
      [availablePlugins, installedPlugins, searchText],
    );

    const openRepositories = useCallback(
      () =>
        navigation.navigate('MoreStack', {
          screen: 'SettingsStack',
          params: { screen: 'RespositorySettings' },
        }),
      [navigation],
    );

    const openBrowseSettings = useCallback(
      () => navigation.navigate('BrowseSettings'),
      [navigation],
    );

    const renderItem = useCallback(
      ({ item }: LegendListRenderItemProps<PluginEntry>) => {
        if (item.type === 'header') {
          return (
            <View
              style={[
                styles.headerRow,
                item.action === 'updateAll' && styles.updateHeaderRow,
              ]}
            >
              <Text
                style={[
                  styles.sectionHeader,
                  { color: theme.onSurfaceVariant },
                ]}
              >
                {item.title}
              </Text>
              {item.action === 'updateAll' ? (
                <Button
                  compact
                  contentStyle={styles.updateAllButtonContent}
                  mode="contained-tonal"
                  onPress={updateAll}
                  style={styles.updateAllButton}
                  title={getString('browseScreen.updateAll')}
                />
              ) : null}
            </View>
          );
        }

        return (
          <PluginRow
            disabled={pendingPluginIds.has(item.plugin.id)}
            ePaper={ePaperOptimizations}
            onInstall={install}
            onOpenDetails={openDetails}
            onOpenWebsite={openWebsite}
            onUpdate={update}
            plugin={item.plugin}
            status={item.status}
            theme={theme}
          />
        );
      },
      [
        ePaperOptimizations,
        install,
        openDetails,
        openWebsite,
        pendingPluginIds,
        theme,
        update,
        updateAll,
      ],
    );

    const fastScrollMetrics = useFastScrollMetrics();

    const refresh = useCallback(async () => {
      setRefreshing(true);
      try {
        const { failedRepositoryCount: failedCount } = await refreshPlugins();
        if (failedCount) {
          showToast(getString('browseScreen.repositoriesUnreachable'));
        }
      } catch (error) {
        showToast(error instanceof Error ? error.message : String(error));
      } finally {
        setRefreshing(false);
      }
    }, [refreshPlugins]);

    return (
      <View style={styles.listContainer}>
        {failedRepositoryCount > 0 ? (
          <View style={styles.noticeWrapper}>
            <Pressable
              accessibilityRole="button"
              disabled={refreshing}
              onPress={refresh}
              android_ripple={{ color: theme.rippleColor }}
              style={[
                styles.repositoryNotice,
                {
                  backgroundColor: tokens.chromeSurface,
                  borderColor: tokens.inkHairline,
                },
              ]}
            >
              <MaterialCommunityIcons
                name="cloud-off-outline"
                size={18}
                color={theme.primary}
              />
              <Text
                style={[
                  styles.repositoryNoticeText,
                  { color: theme.onSurfaceVariant },
                ]}
              >
                {getString('browseScreen.repositoriesUnreachableCached')}
              </Text>
            </Pressable>
          </View>
        ) : null}
        <AnimatedLegendList
          data={entries}
          estimatedItemSize={64}
          getItemType={item => item.type}
          keyExtractor={item => item.key}
          ListEmptyComponent={
            <EmptyView
              description={
                searchText.trim()
                  ? getString('browseScreen.noSearchResults')
                  : getString('browseScreen.noPlugins')
              }
              actions={
                searchText.trim()
                  ? undefined
                  : [
                      {
                        iconName: 'source-repository',
                        onPress: openRepositories,
                        title: getString('browseScreen.repositories'),
                      },
                      {
                        iconName: 'tune',
                        onPress: openBrowseSettings,
                        title: getString('browseSettings'),
                      },
                    ]
              }
              theme={theme}
            />
          }
          contentContainerStyle={[
            styles.listContent,
            !entries.length && styles.emptyList,
          ]}
          recycleItems
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              colors={[theme.onPrimary]}
              progressBackgroundColor={theme.primary}
            />
          }
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          {...fastScrollMetrics.listProps}
        />
        <FastScrollbar metrics={fastScrollMetrics} itemCount={entries.length} />
      </View>
    );
  },
);

// The tab view mounts this scene synchronously on the tab press, so building
// the plugin list would freeze the screen before anything is painted. Paint a
// skeleton first and mount the list on the next frame.
export const PluginsTab = memo((props: PluginsTabProps) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return ready ? (
    <PluginsTabContent {...props} />
  ) : (
    <PluginsSkeletonLoading theme={props.theme} />
  );
});

const styles = StyleSheet.create({
  description: {
    fontSize: 12,
    lineHeight: 18,
  },
  details: {
    flex: 1,
    marginStart: 16,
  },
  emptyList: {
    flexGrow: 1,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: 16,
  },
  icon: {
    borderRadius: FOLIO_RADII.chip,
    borderWidth: StyleSheet.hairlineWidth,
    height: 44,
    width: 44,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    alignSelf: 'center',
    maxWidth: 840,
    paddingBottom: 16,
    width: '100%',
  },
  name: {
    fontSize: 14.5,
    fontWeight: '600',
    lineHeight: 20,
  },
  noticeWrapper: {
    alignSelf: 'center',
    maxWidth: 840,
    paddingHorizontal: 16,
    paddingTop: 8,
    width: '100%',
  },
  pluginMainContent: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
  },
  pluginRow: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    minHeight: 64,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 10,
    position: 'relative',
  },
  pluginRowAction: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  repositoryNotice: {
    alignItems: 'center',
    borderRadius: FOLIO_RADII.button,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 44,
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  repositoryNoticeText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
  sectionHeader: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: 0.2,
    paddingVertical: 10,
  },
  updateAllButton: {
    borderRadius: FOLIO_RADII.button,
  },
  updateAllButtonContent: {
    minHeight: 44,
    paddingHorizontal: 10,
  },
  updateHeaderRow: {
    minHeight: 64,
    paddingVertical: 8,
  },
});
