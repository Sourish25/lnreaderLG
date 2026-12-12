import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useCallback, useMemo, useState } from 'react';
import color from 'color';

import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';

import { getPlugin } from '@plugins/pluginManager';
import { getString } from '@i18n/translations';
import { useAppSettings, useTheme } from '@hooks/persisted';

import { GlobalSearchResult } from '../hooks/useGlobalSearch';
import GlobalSearchSkeletonLoading from '@screens/browse/loadingAnimation/GlobalSearchSkeletonLoading';
import { useLibraryContext } from '@components/Context/LibraryContext';
import NovelCover from '@components/NovelCover';
import { RootStackParamList } from '@navigators/types';
import {
  NovelCoverLayoutProvider,
  useNovelCoverLayoutValue,
} from '@components/NovelCoverLayoutContext';
import { getFolioTokens } from '@theme/folioDesignSystem';

interface GlobalSearchResultsListProps {
  searchResults: GlobalSearchResult[];
  ListEmptyComponent?: React.JSX.Element;
}

const GlobalSearchResultsList: React.FC<GlobalSearchResultsListProps> = ({
  searchResults,
  ListEmptyComponent,
}) => {
  const coverLayout = useNovelCoverLayoutValue(true);
  const keyExtractor = useCallback(
    (item: GlobalSearchResult) => item.plugin.id,
    [],
  );

  return (
    <NovelCoverLayoutProvider value={coverLayout}>
      <FlatList<GlobalSearchResult>
        keyExtractor={keyExtractor}
        data={searchResults}
        contentContainerStyle={styles.resultList}
        renderItem={({ item }) => <GlobalSearchSourceResults item={item} />}
        ListEmptyComponent={ListEmptyComponent}
      />
    </NovelCoverLayoutProvider>
  );
};

const GlobalSearchSourceResults: React.FC<{ item: GlobalSearchResult }> = ({
  item,
}) => {
  const theme = useTheme();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [inActivity, setInActivity] = useState<Record<string, boolean>>({});
  const { novelInLibrary, switchNovelToLibrary } = useLibraryContext();
  const imageRequestInit = getPlugin(item.plugin.id)?.imageRequestInit;

  const errorColor = theme.error;
  const noResultsColor = theme.onSurfaceVariant;

  const navigateToNovel = useCallback(
    (novelItem: { name: string; path: string; pluginId: string }) =>
      navigation.push('ReaderStack', {
        screen: 'Novel',
        params: novelItem,
      }),
    [navigation],
  );

  return useMemo(
    () => (
      <View
        style={[styles.sourceSection, { borderTopColor: tokens.inkHairline }]}
      >
        <Pressable
          android_ripple={{
            color: color(theme.primary).alpha(0.12).string(),
          }}
          style={styles.sourceHeader}
          onPress={() =>
            navigation.navigate('SourceScreen', {
              pluginId: item.plugin.id,
              pluginName: item.plugin.name,
              site: item.plugin.site,
            })
          }
        >
          <View style={styles.sourceTitleWrap}>
            <Text style={[styles.sourceName, { color: theme.onSurface }]}>
              {item.plugin.name}
            </Text>
            <Text style={[styles.language, { color: theme.onSurfaceVariant }]}>
              {item.plugin.lang}
            </Text>
          </View>
          <MaterialCommunityIcons
            name="arrow-right"
            size={20}
            color={theme.onSurfaceVariant}
          />
        </Pressable>
        {item.isLoading ? (
          <GlobalSearchSkeletonLoading theme={theme} />
        ) : item.error ? (
          <Text style={[styles.error, { color: errorColor }]}>
            {item.error}
          </Text>
        ) : (
          <FlatList
            horizontal
            contentContainerStyle={styles.novelsContainer}
            keyExtractor={novelItem => item.plugin.id + '_' + novelItem.path}
            data={item.novels}
            extraData={inActivity}
            ListEmptyComponent={
              <Text style={[styles.listEmpty, { color: noResultsColor }]}>
                {getString('sourceScreen.noResultsFound')}
              </Text>
            }
            renderItem={({ item: novelItem }) => {
              const inLibrary = novelInLibrary(item.plugin.id, novelItem.path);

              return (
                <NovelCover
                  globalSearch
                  item={novelItem}
                  libraryStatus={inLibrary}
                  inActivity={inActivity[novelItem.path]}
                  onPress={() =>
                    navigateToNovel({
                      ...novelItem,
                      pluginId: item.plugin.id,
                    })
                  }
                  theme={theme}
                  onLongPress={async () => {
                    setInActivity(prev => ({
                      ...prev,
                      [novelItem.path]: true,
                    }));

                    await switchNovelToLibrary(novelItem.path, item.plugin.id);

                    setInActivity(prev => ({
                      ...prev,
                      [novelItem.path]: false,
                    }));
                  }}
                  hasSelection={false}
                  isSelected={false}
                  imageRequestInit={imageRequestInit}
                />
              );
            }}
          />
        )}
      </View>
    ),
    [
      errorColor,
      inActivity,
      item.error,
      item.isLoading,
      item.novels,
      item.plugin.id,
      item.plugin.lang,
      item.plugin.name,
      item.plugin.site,
      navigateToNovel,
      navigation,
      imageRequestInit,
      noResultsColor,
      novelInLibrary,
      switchNovelToLibrary,
      theme,
      tokens.inkHairline,
    ],
  );
};

export default GlobalSearchResultsList;

const styles = StyleSheet.create({
  error: {
    marginBottom: 16,
    padding: 16,
  },
  language: {
    fontSize: 12.5,
    marginTop: 2,
  },
  listEmpty: {
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  novelsContainer: {
    padding: 8,
  },
  resultList: {
    alignSelf: 'center',
    flexGrow: 1,
    maxWidth: 960,
    paddingBottom: 60,
    paddingTop: 8,
    width: '100%',
  },
  sourceHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sourceName: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  sourceSection: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  sourceTitleWrap: {
    flex: 1,
    paddingRight: 12,
  },
});
