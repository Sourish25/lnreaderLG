import { useMemo } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { useAppSettings } from '@hooks/persisted';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';
import { NovelItem } from '@plugins/types';
import { NovelCoverImage } from '@components';

interface GlobalSearchNovelCoverProps {
  novel: NovelItem;
  theme: ThemeColors;
  onPress: () => void;
  inLibrary: boolean;
  onLongPress: () => void;
}

const GlobalSearchNovelCover = ({
  novel,
  theme,
  onPress,
  inLibrary,
  onLongPress,
}: GlobalSearchNovelCoverProps) => {
  const { name, cover } = novel;
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  const uri = cover;

  const opacity = inLibrary ? 0.5 : 1;

  return (
    <View style={styles.container}>
      <Pressable
        android_ripple={{ color: theme.rippleColor }}
        style={styles.pressable}
        onPress={onPress}
        onLongPress={onLongPress}
      >
        <NovelCoverImage
          uri={uri}
          theme={theme}
          iconSize={34}
          style={[
            styles.novelCover,
            { borderColor: tokens.inkHairline, opacity },
          ]}
        />
        <Text
          numberOfLines={2}
          style={[styles.title, { color: theme.onSurface }]}
        >
          {name}
        </Text>
      </Pressable>
    </View>
  );
};

export default GlobalSearchNovelCover;

const styles = StyleSheet.create({
  container: {
    borderRadius: FOLIO_RADII.chip,
    flex: 1,
    overflow: 'hidden',
  },
  novelCover: {
    borderRadius: FOLIO_RADII.chip,
    borderWidth: StyleSheet.hairlineWidth,
    height: 150,
    width: 115,
  },
  pressable: {
    borderRadius: FOLIO_RADII.chip,
    flex: 1,
    paddingHorizontal: 5,
    paddingVertical: 4,
  },
  title: {
    flexWrap: 'wrap',
    fontFamily: 'pt-sans-bold',
    fontSize: 14,
    padding: 4,
    width: 115,
  },
});
