import { Image, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appbar, FolioGlyphStage, FolioSurface, List } from '@components';
import { AboutScreenProps, MoreStackScreenProps } from '@navigators/types';
import { FOLIO_RADII } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';

interface MoreHeaderProps {
  title: string;
  navigation:
    | AboutScreenProps['navigation']
    | MoreStackScreenProps['navigation'];
  theme: ThemeColors;
  goBack?: boolean;
}

const CREST_FOCUS = [0.5, 0.48] as const;

export const MoreHeader = ({
  title,
  navigation,
  theme,
  goBack,
}: MoreHeaderProps) => {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const showAppbar = Boolean(title || goBack);

  return (
    <>
      {showAppbar ? (
        <Appbar
          title={title}
          handleGoBack={goBack ? navigation.goBack : undefined}
          mode="small"
          theme={theme}
        />
      ) : (
        <View style={{ height: insets.top + 8 }} />
      )}
      <View style={styles.tabletContainer}>
        <View style={styles.overflow}>
          <FolioSurface
            variant="card"
            theme={theme}
            borderRadius={FOLIO_RADII.sheet}
            style={styles.logoCard}
            contentStyle={styles.logoCardContent}
          >
            <FolioGlyphStage
              theme={theme}
              active={isFocused}
              focusBias={CREST_FOCUS}
              borderRadius={FOLIO_RADII.sheet}
            />
            <Image
              source={require('../../../../assets/logo.png')}
              style={[styles.logo, { tintColor: theme.onSurface }]}
            />
          </FolioSurface>
        </View>
        <List.Divider theme={theme} />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  logo: {
    height: 84,
    width: 84,
  },
  logoCard: {
    marginBottom: 8,
    marginHorizontal: 16,
    marginTop: 4,
  },
  logoCardContent: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 132,
    paddingVertical: 20,
  },
  overflow: {
    overflow: 'hidden',
    paddingBottom: 4,
  },
  tabletContainer: {
    alignSelf: 'center',
    maxWidth: 760,
    width: '100%',
  },
});
