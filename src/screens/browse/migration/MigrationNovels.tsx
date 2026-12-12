import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, FlatListProps } from 'react-native';
import { ProgressBar } from 'react-native-paper';
import {
  useAppSettings,
  useFilteredInstalledPlugins,
  useTheme,
} from '@hooks/persisted';

import MigrationNovelList from './MigrationNovelList';

import { getPlugin } from '@plugins/pluginManager';
import { useLibraryNovels } from '@screens/library/hooks/useLibrary';
import { Appbar, EmptyView, SafeAreaView } from '@components';
import { getFolioTokens } from '@theme/folioDesignSystem';
import GlobalSearchSkeletonLoading from '../loadingAnimation/GlobalSearchSkeletonLoading';
import { MigrateNovelScreenProps } from '@navigators/types';
import { NovelItem } from '@plugins/types';

export interface SourceSearchResult {
  id: string;
  name: string;
  lang: string;
  loading: boolean;
  novels: NovelItem[];
  error?: any;
}

const MigrationNovels = ({ navigation, route }: MigrateNovelScreenProps) => {
  const { novel } = route.params;
  const theme = useTheme();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  const isMounted = React.useRef(true);

  const [progress, setProgress] = useState(0);
  const [searchResults, setSearchResults] = useState<SourceSearchResult[]>([]);

  const { library } = useLibraryNovels();

  const filteredInstalledPlugins = useFilteredInstalledPlugins();

  const getSearchResults = useCallback(async () => {
    setSearchResults(
      filteredInstalledPlugins.map(item => ({
        id: item.id,
        name: item.name,
        lang: item.lang,
        loading: true,
        novels: [],
        error: null,
      })),
    );

    filteredInstalledPlugins.map(async item => {
      if (isMounted.current === true) {
        try {
          const source = getPlugin(item.id);
          if (!source) {
            throw new Error(`Unknown plugin: ${item.id}`);
          }
          const data = await source.searchNovels(novel.name, 1);
          setSearchResults(prevState =>
            prevState.map(pluginItem =>
              pluginItem.id === item.id
                ? { ...pluginItem, novels: data, loading: false }
                : { ...pluginItem },
            ),
          );
        } catch (e: any) {
          setSearchResults(prevState =>
            prevState.map(pluginItem =>
              pluginItem.id === item.id
                ? {
                    ...pluginItem,
                    loading: false,
                    error: e?.message,
                  }
                : pluginItem,
            ),
          );
        }

        setProgress(before => before + 1 / filteredInstalledPlugins.length);
      }
    });
  }, [filteredInstalledPlugins, novel.name]);

  useEffect(() => {
    getSearchResults();
  }, [getSearchResults]);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const colorError = {
    color: theme.error,
  };

  const renderItem: FlatListProps<SourceSearchResult>['renderItem'] = ({
    item,
  }) => (
    <View
      style={[styles.sourceSection, { borderTopColor: tokens.inkHairline }]}
    >
      <View style={styles.padding}>
        <Text style={[styles.sourceName, { color: theme.onSurface }]}>
          {item.name}
        </Text>
        <Text style={[{ color: theme.onSurfaceVariant }, styles.fontSize]}>
          {item.lang}
        </Text>
      </View>
      {item.error ? (
        <Text style={[styles.error, colorError]}>{item.error}</Text>
      ) : item.loading ? (
        <GlobalSearchSkeletonLoading theme={theme} />
      ) : (
        <MigrationNovelList
          data={item}
          fromNovel={novel}
          theme={theme}
          library={library}
          navigation={navigation}
        />
      )}
    </View>
  );

  return (
    <SafeAreaView excludeTop>
      <Appbar
        title={novel.name}
        handleGoBack={navigation.goBack}
        theme={theme}
      />
      {progress > 0 ? (
        <ProgressBar
          color={theme.primary}
          progress={Math.round(1000 * progress) / 1000}
        />
      ) : null}
      <FlatList
        contentContainerStyle={styles.flexGrow}
        data={searchResults}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        extraData={filteredInstalledPlugins}
        ListEmptyComponent={
          <EmptyView
            icon="__φ(．．)"
            description={`Search a novel in your pinned plugins ${
              filteredInstalledPlugins.length === 0 ? '(No plugins pinned)' : ''
            }`}
            theme={theme}
          />
        }
      />
    </SafeAreaView>
  );
};

export default MigrationNovels;

const styles = StyleSheet.create({
  error: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  flexGrow: {
    alignSelf: 'center',
    flexGrow: 1,
    maxWidth: 960,
    paddingBottom: 24,
    paddingTop: 4,
    width: '100%',
  },
  fontSize: { fontSize: 12.5, marginTop: 2 },
  padding: { paddingHorizontal: 16, paddingVertical: 12 },
  sourceName: { fontSize: 15, fontWeight: '700', letterSpacing: -0.1 },
  sourceSection: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
