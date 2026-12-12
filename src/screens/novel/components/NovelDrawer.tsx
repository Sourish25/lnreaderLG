import {
  LegendList,
  LegendListRenderItemProps,
} from '@legendapp/list/react-native';
import { useAppSettings } from '@hooks/persisted';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface NovelDrawerProps {
  theme: ThemeColors;
  pages: string[];
  pageIndex: number;
  openPage: (index: number) => void;
  closeDrawer: () => void;
}
export default function NovelDrawer({
  theme,
  pages,
  pageIndex,
  openPage,
  closeDrawer,
}: NovelDrawerProps) {
  const insets = useSafeAreaInsets();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = getFolioTokens(theme, ePaperOptimizations);

  const renderItem = ({ item, index }: LegendListRenderItemProps<string>) => {
    const isActive = index === pageIndex;
    return (
      <View
        style={[
          styles.drawerElementContainer,
          isActive && {
            backgroundColor: tokens.activePillTop,
            borderColor: tokens.activePillRim,
            borderWidth: StyleSheet.hairlineWidth,
          },
        ]}
      >
        <Pressable
          android_ripple={{ color: theme.rippleColor }}
          style={styles.pageCtn}
          onPress={() => {
            openPage(index);
            closeDrawer();
          }}
        >
          <View>
            <Text
              style={[
                { color: isActive ? theme.onSurface : theme.onSurfaceVariant },
                isActive && styles.activeLabel,
              ]}
            >
              {item}
            </Text>
          </View>
        </Pressable>
      </View>
    );
  };
  return (
    <View
      style={[
        styles.drawer,
        {
          backgroundColor: theme.surface,
          paddingBottom: insets.bottom,
          paddingTop: insets.top,
        },
      ]}
    >
      <Text
        style={[
          styles.headerCtn,
          { color: theme.onSurface, borderBottomColor: tokens.inkHairline },
        ]}
      >
        Novel pages
      </Text>
      <LegendList
        data={pages}
        recycleItems
        extraData={pageIndex}
        renderItem={renderItem}
        keyExtractor={(item, index) => `novel_page_${index}_${item}`}
        estimatedItemSize={60}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  activeLabel: {
    fontWeight: '600',
  },
  drawer: {
    flex: 1,
  },
  drawerElementContainer: {
    borderRadius: FOLIO_RADII.button,
    margin: 4,
    marginLeft: 16,
    marginRight: 16,
    minHeight: 48,
    overflow: 'hidden',
  },
  headerCtn: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
    padding: 16,
  },
  pageCtn: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
});
