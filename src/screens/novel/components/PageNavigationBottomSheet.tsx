import React, { useMemo, useRef } from 'react';
import { StyleSheet, View, Pressable, Text } from 'react-native';
import {
  LegendList,
  LegendListRef,
  LegendListRenderItemProps,
} from '@legendapp/list/react-native';
import color from 'color';

import BottomSheet, {
  BottomSheetRef,
} from '@components/BottomSheet/BottomSheet';
import { useAppSettings } from '@hooks/persisted';
import { getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';

interface PageNavigationBottomSheetProps {
  bottomSheetRef: React.RefObject<BottomSheetRef | null>;
  theme: ThemeColors;
  pages: string[];
  pageIndex: number;
  openPage: (index: number) => void;
}

export default function PageNavigationBottomSheet({
  bottomSheetRef,
  theme,
  pages,
  pageIndex,
  openPage,
}: PageNavigationBottomSheetProps) {
  const listRef = useRef<LegendListRef>(null);
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  const renderItem = ({ item, index }: LegendListRenderItemProps<string>) => {
    const isSelected = index === pageIndex;
    return (
      <View
        style={[
          styles.pageItemContainer,
          isSelected && {
            backgroundColor: tokens.activePillTop,
          },
        ]}
      >
        <Pressable
          android_ripple={{
            color: isSelected
              ? color(theme.onSecondaryContainer ?? theme.primary)
                  .alpha(0.2)
                  .string()
              : theme.rippleColor,
          }}
          style={styles.pageItem}
          onPress={() => {
            openPage(index);
            bottomSheetRef.current?.close();
          }}
        >
          <View style={styles.pageItemContent}>
            <Text
              style={[
                styles.pageText,
                {
                  color: isSelected
                    ? theme.onSecondaryContainer
                    : theme.onSurfaceVariant,
                },
              ]}
            >
              Page {item}
            </Text>
          </View>
        </Pressable>
      </View>
    );
  };

  return (
    <BottomSheet
      bottomSheetRef={bottomSheetRef}
      snapPoints={[Math.min(400, pages.length * 56 + 100)]}
      scrollableRef={listRef}
    >
      <View style={styles.contentContainer}>
        <LegendList
          ref={listRef}
          data={pages}
          recycleItems
          extraData={pageIndex}
          renderItem={renderItem}
          keyExtractor={(item, index) => `page_${index}_${item}`}
          estimatedItemSize={56}
          contentContainerStyle={styles.listContent}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    alignSelf: 'center',
    flex: 1,
    maxHeight: 400,
    maxWidth: 640,
    width: '100%',
  },
  listContent: {
    paddingBottom: 8,
    paddingTop: 4,
  },
  pageItem: {
    flex: 1,
    justifyContent: 'center',
    minHeight: 56,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  pageItemContainer: {
    borderRadius: 0,
    marginHorizontal: 0,
    overflow: 'hidden',
  },
  pageItemContent: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pageText: {},
});
