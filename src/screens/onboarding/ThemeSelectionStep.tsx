import React, { useMemo } from 'react';
import {
  Alert,
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import {
  useMMKVBoolean,
  useMMKVNumber,
  useMMKVString,
} from 'react-native-mmkv';
import { SegmentedControl } from '@components';
import type { SegmentedControlOption } from '@components/SegmentedControl';
import { ThemePicker } from '@components/ThemePicker/ThemePicker';
import { ThemeColors } from '@theme/types';
import { useTheme } from '@hooks/persisted';
import { useEPaperOptimizations } from '@hooks/persisted/useEPaperOptimizations';
import { darkThemes, lightThemes, E_PAPER_THEME_ID } from '@theme/md3';
import {
  getSystemDynamicTheme,
  isDynamicThemeAvailable,
  toDynamicThemeColors,
} from '@theme/dynamic';
import { getString } from '@i18n/translations';
import { LegendList } from '@legendapp/list/react-native';
import Switch from '@components/Switch/Switch';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';

type ThemeMode = 'light' | 'dark' | 'system';

interface AmoledToggleProps {
  theme: ThemeColors;
  ePaperOptimizations: boolean;
}

const AmoledToggle: React.FC<AmoledToggleProps> = ({
  theme,
  ePaperOptimizations,
}) => {
  const [isAmoledBlack = false, setAmoledBlack] =
    useMMKVBoolean('AMOLED_BLACK');
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  const toggle = () => setAmoledBlack(!isAmoledBlack);

  if (!theme.isDark) return null;

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: isAmoledBlack }}
      style={[
        styles.amoledContainer,
        {
          backgroundColor: tokens.chromeSurface,
          borderColor: tokens.inkHairline,
        },
      ]}
      onPress={toggle}
    >
      <Text style={[styles.amoledLabel, { color: theme.onSurface }]}>
        {getString('appearanceScreen.pureBlackDarkMode')}
      </Text>
      <Switch value={isAmoledBlack} onValueChange={toggle} />
    </Pressable>
  );
};

export default function ThemeSelectionStep() {
  const theme = useTheme();
  const [themeMode = 'system', setThemeMode] = useMMKVString('THEME_MODE');
  const [, setThemeId] = useMMKVNumber('APP_THEME_ID');
  const {
    ePaperOptimizations,
    applyEPaperOptimizations,
    disableEPaperOptimizations,
  } = useEPaperOptimizations();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  const { width: windowWidth } = useWindowDimensions();
  const numColumns = windowWidth >= 840 ? 5 : windowWidth >= 600 ? 4 : 3;
  // OnboardingScreen caps card width at 640dp with 16dp outer + 16dp inner horizontal padding.
  const availableGridWidth = Math.min(windowWidth - 32, 640) - 32;
  const cardWidth = Math.min(
    112,
    Math.max(
      76,
      Math.floor((availableGridWidth - (numColumns - 1) * 12) / numColumns),
    ),
  );
  const currentMode = themeMode as ThemeMode;

  const availableThemes = useMemo(() => {
    const themes = theme.isDark ? darkThemes : lightThemes;
    if (!isDynamicThemeAvailable) {
      return themes;
    }

    return [
      toDynamicThemeColors(getSystemDynamicTheme(), theme.isDark),
      ...themes,
    ];
  }, [theme]);

  const themeModeOptions: SegmentedControlOption<ThemeMode>[] = useMemo(
    () => [
      {
        value: 'system',
        label: getString('onboardingScreen.system'),
      },
      {
        value: 'light',
        label: getString('onboardingScreen.light'),
      },
      {
        value: 'dark',
        label: getString('onboardingScreen.dark'),
      },
    ],
    [],
  );

  const handleModeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
  };

  const handleThemeSelect = (selectedTheme: ThemeColors) => {
    if (selectedTheme.id === E_PAPER_THEME_ID) {
      setThemeId(selectedTheme.id);
      if (theme.id !== E_PAPER_THEME_ID && !ePaperOptimizations) {
        applyEPaperOptimizations();
      }
      return;
    }

    if (theme.id === E_PAPER_THEME_ID && ePaperOptimizations) {
      Alert.alert(
        getString('appearanceScreen.ePaperLeaveTitle'),
        getString('appearanceScreen.ePaperLeaveDescription'),
        [
          {
            text: getString('appearanceScreen.ePaperKeep'),
            onPress: () => setThemeId(selectedTheme.id),
          },
          {
            text: getString('appearanceScreen.ePaperRestore'),
            onPress: () => {
              disableEPaperOptimizations();
              setThemeId(selectedTheme.id);
            },
          },
        ],
      );
      return;
    }

    setThemeId(selectedTheme.id);
  };

  return (
    <View style={styles.container}>
      <View style={styles.segmentedControlContainer}>
        <SegmentedControl
          options={themeModeOptions}
          value={currentMode}
          onChange={handleModeChange}
          theme={theme}
        />
      </View>
      <LegendList
        key={`themes-${numColumns}`}
        numColumns={numColumns}
        recycleItems={false}
        showsHorizontalScrollIndicator={false}
        data={availableThemes}
        extraData={[theme, ePaperOptimizations, cardWidth]}
        keyExtractor={item => 'theme-' + item.id}
        renderItem={({ item }) => (
          <View style={styles.pickerCell}>
            <ThemePicker
              currentTheme={theme}
              theme={item}
              cardWidth={cardWidth}
              onPress={() => handleThemeSelect(item)}
            />
          </View>
        )}
      />
      {theme.id === E_PAPER_THEME_ID && (
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: ePaperOptimizations }}
          style={[
            styles.amoledContainer,
            {
              backgroundColor: tokens.chromeSurface,
              borderColor: tokens.inkHairline,
            },
          ]}
          onPress={
            ePaperOptimizations
              ? disableEPaperOptimizations
              : applyEPaperOptimizations
          }
        >
          <View style={styles.ePaperText}>
            <Text style={[styles.amoledLabel, { color: theme.onSurface }]}>
              {getString('appearanceScreen.ePaperApply')}
            </Text>
            <Text style={{ color: theme.onSurfaceVariant }}>
              {getString('onboardingScreen.ePaperOptimizationsDescription')}
            </Text>
          </View>
          <Switch
            value={ePaperOptimizations}
            onValueChange={
              ePaperOptimizations
                ? disableEPaperOptimizations
                : applyEPaperOptimizations
            }
          />
        </Pressable>
      )}
      <AmoledToggle theme={theme} ePaperOptimizations={ePaperOptimizations} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  segmentedControlContainer: {
    marginBottom: 24,
  },
  amoledContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: FOLIO_RADII.button,
    borderWidth: 1,
    minHeight: 44,
    marginBottom: 12,
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  amoledLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  ePaperText: {
    flex: 1,
    paddingRight: 12,
  },
  pickerCell: {
    alignItems: 'center',
  },
});
