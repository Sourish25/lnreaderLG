import { StyleSheet, FlatList, Text, FlatListProps } from 'react-native';

import MigrationSourceItem from './MigrationSourceItem';

import { useFilteredInstalledPlugins, useTheme } from '@hooks/persisted';
import { useLibraryNovels } from '@screens/library/hooks/useLibrary';
import { Appbar, EmptyView, SafeAreaView } from '@components';
import { MigrationScreenProps } from '@navigators/types';
import { PluginItem } from '@plugins/types';
import { getString } from '@i18n/translations';

const Migration = ({ navigation }: MigrationScreenProps) => {
  const theme = useTheme();

  const { library } = useLibraryNovels();
  const filteredInstalledPlugins = useFilteredInstalledPlugins();

  const novelsPerSource = (pluginId: string) =>
    library.filter(novel => novel.pluginId === pluginId).length;

  const plugins = filteredInstalledPlugins.filter(
    plugin => library.find(novel => novel.pluginId === plugin.id) !== undefined,
  );

  const renderItem: FlatListProps<PluginItem>['renderItem'] = ({ item }) => (
    <MigrationSourceItem
      item={item}
      theme={theme}
      noOfNovels={novelsPerSource(item.id)}
      onPress={() => navigation.navigate('SourceNovels', { pluginId: item.id })}
    />
  );

  const ListHeaderComponent = plugins.length ? (
    <Text style={[{ color: theme.onSurfaceVariant }, styles.listHeader]}>
      {getString('browseScreen.migration.selectSourceDesc')}
    </Text>
  ) : undefined;

  return (
    <SafeAreaView excludeTop>
      <Appbar
        title={getString('browseScreen.migration.selectSource')}
        handleGoBack={navigation.goBack}
        theme={theme}
      />
      <FlatList
        data={plugins}
        contentContainerStyle={[
          styles.listContent,
          !plugins.length && styles.emptyList,
        ]}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListHeaderComponent={ListHeaderComponent}
        ListEmptyComponent={
          <EmptyView
            description={getString('browseScreen.noSources')}
            theme={theme}
          />
        }
      />
    </SafeAreaView>
  );
};

export default Migration;

const styles = StyleSheet.create({
  emptyList: {
    flexGrow: 1,
  },
  listContent: {
    alignSelf: 'center',
    maxWidth: 840,
    paddingBottom: 48,
    width: '100%',
  },
  listHeader: {
    fontSize: 13.5,
    fontWeight: '600',
    paddingBottom: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
});
