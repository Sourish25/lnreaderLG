import { useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Appbar, FolioGlyphStage, FolioSurface, List } from '@components';
import { AboutScreenProps, MoreStackScreenProps } from '@navigators/types';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';

interface MoreHeaderProps {
  title: string;
  navigation:
    | AboutScreenProps['navigation']
    | MoreStackScreenProps['navigation'];
  theme: ThemeColors;
  goBack?: boolean;
}

const CREST_FOCUS = [0.5, 0.45] as const;

export const MoreHeader = ({
  title,
  navigation,
  theme,
  goBack,
}: MoreHeaderProps) => {
  const tokens = useMemo(() => getFolioTokens(theme ?? {}), [theme]);

  return (
    <>
      <Appbar
        title={title}
        handleGoBack={goBack ? navigation.goBack : undefined}
        mode="small"
        theme={theme}
      />
      <View style={styles.overflow}>
        <FolioSurface
          variant="card"
          theme={theme}
          borderRadius={FOLIO_RADII.sheet}
          style={[
            styles.logoContainer,
            {
              borderColor: tokens.inkHairline,
            },
          ]}
        >
          <FolioGlyphStage
            theme={theme}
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
    </>
  );
};

const styles = StyleSheet.create({
  logo: {
    height: 84,
    width: 84,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    marginHorizontal: 16,
    marginTop: 4,
    minHeight: 132,
    overflow: 'hidden',
    paddingVertical: 20,
  },
  overflow: {
    overflow: 'hidden',
    paddingBottom: 4,
  },
});
