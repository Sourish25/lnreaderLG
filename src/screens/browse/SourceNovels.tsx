import { StyleSheet, FlatList, FlatListProps } from 'react-native';
import { useTheme } from '@hooks/persisted';

import ListView from '../../components/ListView';
import { Appbar, EmptyView, SafeAreaView } from '@components';
import { SourceNovelsScreenProps } from '@navigators/types';
import { NovelInfo } from '@database/types';
import { getString } from '@i18n/translations';
import { useLibraryNovels } from '@screens/library/hooks/useLibrary';

const SourceNovels = ({ navigation, route }: SourceNovelsScreenProps) => {
  const pluginId = route.params.pluginId;
  const theme = useTheme();
  const { library } = useLibraryNovels();

  const sourceNovels = library.filter(novel => novel.pluginId === pluginId);

  const renderItem: FlatListProps<NovelInfo>['renderItem'] = ({ item }) => (
    <ListView
      item={item}
      theme={theme}
      onPress={() =>
        navigation.navigate('MigrateNovel', {
          novel: item,
        })
      }
    />
  );

  return (
    <SafeAreaView excludeTop>
      <Appbar
        title={getString('browseScreen.selectNovel')}
        handleGoBack={navigation.goBack}
        theme={theme}
      />
      <FlatList
        data={sourceNovels}
        contentContainerStyle={[
          styles.listContent,
          !sourceNovels.length && styles.emptyList,
        ]}
        keyExtractor={item => 'migrateFrom' + item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <EmptyView
            description={getString('browseScreen.noSource')}
            theme={theme}
          />
        }
      />
    </SafeAreaView>
  );
};

export default SourceNovels;

const styles = StyleSheet.create({
  emptyList: {
    flexGrow: 1,
  },
  listContent: {
    alignSelf: 'center',
    maxWidth: 840,
    paddingBottom: 24,
    paddingHorizontal: 4,
    width: '100%',
  },
});
