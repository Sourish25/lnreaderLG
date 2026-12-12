import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TabView } from 'react-native-tab-view';

import { useAppSettings, useTheme } from '@hooks/persisted';
import { getString } from '@i18n/translations';
import { getFolioTokens } from '@theme/folioDesignSystem';

import {
  Appbar,
  ErrorScreenV2,
  LoadingScreenV2,
  SafeAreaView,
  TopTabBar,
} from '@components';

import countBy from 'lodash-es/countBy';
import { LibraryStats } from '@database/types';
import {
  getAggregateStatsFromDb,
  getTopCategoriesByTimeSpentFromDb,
  getTopNovelsByTimeSpentFromDb,
  getNovelsWithGenresFromDb,
  type NovelWithGenres,
} from '@database/queries/StatsQueries';
import { OverviewTab } from './OverviewTab';
import { PluginsTab } from './PluginsTab';
import { TimeTab } from './TimeTab';

type StatsRoute = {
  key: 'overview' | 'plugins' | 'time';
  title: string;
};

const StatsScreen = () => {
  const theme = useTheme();
  const { reduceAppAnimations = false, ePaperOptimizations = false } =
    useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const navigation = useNavigation<any>();

  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<LibraryStats>({});
  const [error, setError] = useState<unknown>();
  const [allNovels, setAllNovels] = useState<NovelWithGenres[]>([]);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      try {
        const [aggregateStats, topNovels, topCategories, novelsWithGenres] =
          await Promise.all([
            getAggregateStatsFromDb(),
            getTopNovelsByTimeSpentFromDb(),
            getTopCategoriesByTimeSpentFromDb(),
            getNovelsWithGenresFromDb(),
          ]);

        if (!cancelled) {
          const allGenres: string[] = [];
          const statusMap: Record<string, number> = {};
          for (const n of novelsWithGenres) {
            if (n.genres) {
              allGenres.push(...n.genres.split(/\s*,\s*/));
            }
            const s = n.status?.trim() || 'Unknown';
            statusMap[s] = (statusMap[s] ?? 0) + 1;
          }
          const genres = countBy(allGenres);

          setStats({
            ...aggregateStats,
            ...topNovels,
            ...topCategories,
            genres,
            status: statusMap,
          });
        }
        if (!cancelled) setAllNovels(novelsWithGenres);
      } catch (err) {
        if (!cancelled) {
          setError(err);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadStats();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleNovelPress = useCallback(
    (novel: {
      id: number;
      name: string;
      path: string;
      cover: string | null;
      pluginId: string;
    }) => {
      navigation.navigate('ReaderStack', {
        screen: 'Novel',
        params: {
          name: novel.name,
          path: novel.path,
          pluginId: novel.pluginId,
          cover: novel.cover,
        },
      });
    },
    [navigation],
  );

  const layout = useWindowDimensions();

  const routes: StatsRoute[] = useMemo(
    () => [
      { key: 'overview', title: getString('generalSettings') },
      { key: 'plugins', title: getString('statsScreen.plugins') },
      { key: 'time', title: getString('statsScreen.readingTime') },
    ],
    [],
  );

  const navigationState = useMemo(() => ({ index, routes }), [index, routes]);
  const initialLayout = useMemo(
    () => ({ width: layout.width }),
    [layout.width],
  );

  const renderTabBar = useCallback(
    (props: any) => (
      <TopTabBar
        {...props}
        indicatorStyle={[
          styles.tabBarIndicator,
          { backgroundColor: theme.primary },
        ]}
        style={[
          styles.tabBar,
          {
            backgroundColor: theme.background,
            borderBottomColor: tokens.inkHairline,
          },
        ]}
        tabStyle={styles.tabStyle}
        gap={0}
        inactiveColor={theme.onSurfaceVariant}
        activeColor={theme.primary}
        android_ripple={{ color: theme.rippleColor }}
      />
    ),
    [
      theme.background,
      theme.onSurfaceVariant,
      theme.primary,
      theme.rippleColor,
      tokens.inkHairline,
    ],
  );

  const renderScene = useCallback(
    ({ route: tabRoute }: { route: StatsRoute }) => {
      switch (tabRoute.key) {
        case 'overview':
          return (
            <OverviewTab
              allNovels={allNovels}
              stats={stats}
              theme={theme}
              onNovelPress={handleNovelPress}
              navigation={navigation}
            />
          );
        case 'plugins':
          return (
            <PluginsTab
              allNovels={allNovels}
              theme={theme}
              onNovelPress={handleNovelPress}
            />
          );
        case 'time':
          return <TimeTab stats={stats} theme={theme} />;
      }
    },
    [allNovels, stats, theme, handleNovelPress, navigation],
  );

  const Header = (
    <Appbar
      title={getString('statsScreen.title')}
      handleGoBack={navigation.goBack}
      theme={theme}
    />
  );

  if (error) {
    return (
      <SafeAreaView excludeTop>
        {Header}
        <ErrorScreenV2 error={error} />
      </SafeAreaView>
    );
  }
  if (isLoading) {
    return (
      <SafeAreaView excludeTop>
        {Header}
        <LoadingScreenV2 theme={theme} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView excludeTop>
      {Header}
      <TabView
        animationEnabled={!reduceAppAnimations}
        navigationState={navigationState}
        renderTabBar={renderTabBar}
        renderScene={renderScene}
        onIndexChange={setIndex}
        initialLayout={initialLayout}
        lazy
      />
    </SafeAreaView>
  );
};

export default StatsScreen;

const styles = StyleSheet.create({
  tabBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    elevation: 0,
  },
  tabBarIndicator: {
    height: 3.5,
  },
  tabStyle: {
    flex: 1,
  },
});
