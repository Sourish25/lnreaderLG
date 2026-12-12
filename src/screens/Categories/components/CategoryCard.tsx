import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useMemo } from 'react';

import { Category } from '@database/types';
import { useAppSettings, useTheme } from '@hooks/persisted';
import AddCategoryModal from './AddCategoryModal';
import { useBoolean } from '@hooks';
import { Portal } from 'react-native-paper';
import IconButton from '@components/IconButtonV2/IconButtonV2';
import {
  FOLIO_RADII,
  getFolioAccentPillColors,
  getFolioTokens,
} from '@theme/folioDesignSystem';
import DeleteCategoryModal from './DeleteCategoryModal';

interface CategoryCardProps {
  category: Category;
  getCategories: () => Promise<void>;
  drag: () => void;
  isActive: boolean;
}

const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  getCategories,
  drag,
  isActive,
}) => {
  const theme = useTheme();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const pillColors = useMemo(
    () => getFolioAccentPillColors(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  const {
    value: categoryModalVisible,
    setTrue: showCategoryModal,
    setFalse: closeCategoryModal,
  } = useBoolean();

  const {
    value: deletecategoryModalVisible,
    setTrue: showDeleteCategoryModal,
    setFalse: closeDeleteCategoryModal,
  } = useBoolean();

  const isSystemCategory = category.id <= 2;

  return (
    <>
      <View
        style={[
          styles.cardCtn,
          {
            backgroundColor: isActive
              ? tokens.chromeElevated
              : tokens.chromeSurface,
            borderColor: isActive ? theme.primary : tokens.inkHairline,
          },
          isActive && styles.activeCard,
        ]}
      >
        <View style={styles.buttonsCtn}>
          <IconButton
            name="drag-horizontal-variant"
            color={theme.onSurfaceVariant}
            theme={theme}
            padding={10}
            onPressIn={drag}
            style={styles.dragHandle}
          />
          <Pressable
            accessibilityRole="button"
            disabled={isSystemCategory}
            onPress={showCategoryModal}
            style={styles.nameCtn}
          >
            <Text
              style={[
                styles.name,
                {
                  color: theme.onSurface,
                },
              ]}
              numberOfLines={1}
            >
              {category.name}
            </Text>
          </Pressable>
          {isSystemCategory && (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: pillColors.backgroundColor,
                  borderColor: pillColors.borderColor,
                },
              ]}
            >
              <Text style={[styles.badgeText, { color: pillColors.textColor }]}>
                System
              </Text>
            </View>
          )}

          <IconButton
            name="pencil-outline"
            color={isSystemCategory ? theme.onSurfaceDisabled : theme.onSurface}
            padding={10}
            style={styles.manageBtn}
            onPress={showCategoryModal}
            theme={theme}
            disabled={isSystemCategory}
          />

          <IconButton
            name="delete-outline"
            color={isSystemCategory ? theme.onSurfaceDisabled : theme.onSurface}
            padding={10}
            style={styles.manageBtn}
            onPress={showDeleteCategoryModal}
            theme={theme}
            disabled={isSystemCategory}
          />
        </View>
      </View>
      <Portal>
        <AddCategoryModal
          isEditMode
          category={category}
          visible={categoryModalVisible}
          closeModal={closeCategoryModal}
          onSuccess={getCategories}
        />
        <DeleteCategoryModal
          category={category}
          visible={deletecategoryModalVisible}
          closeModal={closeDeleteCategoryModal}
          onSuccess={getCategories}
        />
      </Portal>
    </>
  );
};

export default CategoryCard;

const styles = StyleSheet.create({
  activeCard: {
    elevation: 8,
    opacity: 0.9,
  },
  badge: {
    alignSelf: 'center',
    borderRadius: FOLIO_RADII.pill,
    borderWidth: 1,
    marginEnd: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  buttonsCtn: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  cardCtn: {
    borderRadius: FOLIO_RADII.button,
    borderWidth: 1,
    marginBottom: 8,
    marginHorizontal: 16,
    minHeight: 60,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  dragHandle: {
    marginEnd: 2,
  },
  manageBtn: {
    marginStart: 2,
  },
  name: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '600',
    marginEnd: 8,
  },
  nameCtn: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    marginStart: 6,
    minHeight: 44,
    paddingEnd: 8,
    paddingVertical: 4,
  },
});
