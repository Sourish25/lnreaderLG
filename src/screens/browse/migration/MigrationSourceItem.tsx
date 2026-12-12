import { useMemo } from 'react';
import { useAppSettings } from '@hooks/persisted';
import { PluginItem } from '@plugins/types';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';
import { View, Text, Image, StyleSheet } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

interface MigrationSourceCardProps {
  item: PluginItem;
  theme: ThemeColors;
  noOfNovels: number;
  onPress: () => void;
}

const MigrationSourceCard = ({
  item,
  theme,
  noOfNovels,
  onPress,
}: MigrationSourceCardProps) => {
  const { name, iconUrl, lang } = item;
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  return (
    <TouchableRipple
      style={[styles.cardContainer, { borderBottomColor: tokens.inkHairline }]}
      onPress={onPress}
      rippleColor={theme.rippleColor}
    >
      <>
        <Image
          source={{ uri: iconUrl }}
          style={[
            styles.sourceIcon,
            {
              backgroundColor: theme.surfaceContainerHigh ?? theme.surface,
              borderColor: tokens.inkHairline,
            },
          ]}
        />
        <View style={styles.sourceDetailsContainer}>
          <Text
            numberOfLines={1}
            style={[
              {
                color: theme.onSurface,
              },
              styles.sourceName,
            ]}
          >
            {name} {`(${noOfNovels || 0})`}
          </Text>
          <Text
            style={[
              {
                color: theme.onSurfaceVariant,
              },
              styles.sourceLang,
            ]}
          >
            {lang}
          </Text>
        </View>
      </>
    </TouchableRipple>
  );
};

export default MigrationSourceCard;

const styles = StyleSheet.create({
  cardContainer: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sourceDetailsContainer: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    marginStart: 16,
  },
  sourceIcon: {
    borderRadius: FOLIO_RADII.chip,
    borderWidth: StyleSheet.hairlineWidth,
    height: 44,
    width: 44,
  },
  sourceLang: {
    fontSize: 12.5,
  },
  sourceName: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '600',
  },
});
