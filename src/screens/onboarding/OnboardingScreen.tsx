import { useTheme } from '@hooks/persisted';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image, StyleSheet, View } from 'react-native';
import { Button, FolioGlyphStage, FolioSurface } from '@components';
import ThemeSelectionStep from './ThemeSelectionStep';
import { useState } from 'react';
import { MMKVStorage } from '@utils/mmkv/mmkv';
import { getString } from '@i18n/translations';
import { FOLIO_RADII } from '@theme/folioDesignSystem';

enum OnboardingStep {
  PICK_THEME,
}

const ONBOARDING_FOCUS = [0.8, 0.18] as const;

export default function OnboardingScreen() {
  const theme = useTheme();
  const [step] = useState<OnboardingStep>(OnboardingStep.PICK_THEME);

  const renderStep = () => {
    switch (step) {
      case OnboardingStep.PICK_THEME:
        return <ThemeSelectionStep />;
      default:
        return <ThemeSelectionStep />;
    }
  };
  const renderHelptext = () => {
    switch (step) {
      case OnboardingStep.PICK_THEME:
        return getString('onboardingScreen.pickATheme');
      default:
        return getString('onboardingScreen.pickATheme');
    }
  };

  return (
    <SafeAreaView style={[{ backgroundColor: theme.background }, styles.root]}>
      <FolioGlyphStage
        theme={theme}
        focusBias={ONBOARDING_FOCUS}
        testID="onboarding-glyph-stage"
      />
      <View style={[styles.heroHeader, styles.tabletColumn]}>
        <Image
          source={require('../../../assets/logo.png')}
          tintColor={theme.primary}
          style={styles.logo}
        />
        <Text
          variant="headlineLarge"
          style={[{ color: theme.onBackground }, styles.headline]}
        >
          {getString('onboardingScreen.welcome')}
        </Text>
        <Text style={[{ color: theme.onSurfaceVariant }, styles.helpText]}>
          {renderHelptext()}
        </Text>
      </View>
      <FolioSurface
        variant="card"
        theme={theme}
        borderRadius={FOLIO_RADII.sheet}
        style={[styles.stepContainer, styles.tabletColumn]}
        contentStyle={styles.stepContent}
      >
        {renderStep()}
      </FolioSurface>

      <Button
        title={getString('onboardingScreen.complete')}
        mode="contained"
        style={[styles.completeButton, styles.tabletColumn]}
        onPress={() => {
          MMKVStorage.set('IS_ONBOARDED', true);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    height: '100%',
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 28,
  },
  heroHeader: {
    marginBottom: 4,
  },
  logo: {
    width: 76,
    height: 76,
    marginBottom: 4,
  },
  headline: {
    fontWeight: '700',
    letterSpacing: -0.4,
    paddingBottom: 4,
  },
  helpText: {
    fontSize: 15,
    fontWeight: '500',
    paddingBottom: 12,
  },
  stepContainer: {
    flexBasis: '20%',
    flexGrow: 1,
    marginBottom: 16,
    position: 'relative',
  },
  stepContent: {
    paddingTop: 16,
  },
  tabletColumn: {
    alignSelf: 'center',
    maxWidth: 640,
    width: '100%',
  },
  completeButton: {
    borderRadius: FOLIO_RADII.button,
  },
});
