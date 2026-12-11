import React, { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from 'react-native-paper';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import { Canvas, Circle, Fill, Shader } from 'react-native-skia';
import {
  Easing,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { getFolioAtmosphereEffect } from '@components/FolioSurface/folioShaders';
import { useAppSettings } from '@hooks/persisted/useSettings';
import {
  FOLIO_RADII,
  colorToRgbaTuple,
  getFolioAccentPillColors,
  getFolioTokens,
} from '@theme/folioDesignSystem';
import { ThemeColors } from '../../theme/types';

interface EmptyViewProps {
  icon?: string;
  description: string;
  theme: ThemeColors;
  actions?: {
    iconName: string;
    title: string;
    onPress: () => void;
  }[];
}

const HALO_WIDTH = 224;
const HALO_HEIGHT = 152;

const EmptyView: React.FC<EmptyViewProps> = ({
  icon,
  description,
  theme,
  actions,
}) => {
  const {
    reduceAppAnimations = false,
    disableLoadingAnimations = false,
    ePaperOptimizations = false,
  } = useAppSettings();
  const staticMode =
    reduceAppAnimations || disableLoadingAnimations || ePaperOptimizations;

  const tokens = useMemo(
    () => getFolioTokens(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const actionPillColors = useMemo(
    () => getFolioAccentPillColors(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const atmosphereEffect = useMemo(
    () => (ePaperOptimizations ? null : getFolioAtmosphereEffect()),
    [ePaperOptimizations],
  );

  const time = useSharedValue(0);

  useEffect(() => {
    if (staticMode) {
      time.value = 0;
      return;
    }
    time.value = withRepeat(
      withTiming(Math.PI * 20, {
        duration: 42000,
        easing: Easing.linear,
      }),
      -1,
      false,
    );
  }, [staticMode, time]);

  const accentTuple = useMemo(
    () => colorToRgbaTuple(theme.primary, '#4F7DF3'),
    [theme.primary],
  );
  const inkTuple = useMemo(
    () => colorToRgbaTuple(theme.outline, '#757780'),
    [theme.outline],
  );
  const isDarkFlag = theme.isDark ? 1 : 0;

  const haloConfig = useSharedValue({
    accentColor: accentTuple,
    inkColor: inkTuple,
    isDark: isDarkFlag,
  });

  useEffect(() => {
    haloConfig.value = {
      accentColor: accentTuple,
      inkColor: inkTuple,
      isDark: isDarkFlag,
    };
  }, [haloConfig, accentTuple, inkTuple, isDarkFlag]);

  const shaderUniforms = useDerivedValue(() => {
    'worklet';
    const cfg = haloConfig.value;
    return {
      resolution: [HALO_WIDTH, HALO_HEIGHT],
      accentColor: cfg.accentColor,
      inkColor: cfg.inkColor,
      time: time.value,
      isDark: cfg.isDark,
    };
  });

  const textColor = theme.onSurfaceVariant || theme.outline;

  return (
    <View style={styles.container}>
      <View style={styles.emblemStage}>
        {!ePaperOptimizations ? (
          <Canvas style={styles.canvas} pointerEvents="none">
            {atmosphereEffect ? (
              <Fill>
                <Shader source={atmosphereEffect} uniforms={shaderUniforms} />
              </Fill>
            ) : null}
            <Circle
              cx={HALO_WIDTH / 2}
              cy={HALO_HEIGHT / 2}
              r={64}
              style="stroke"
              strokeWidth={0.85}
              color={tokens.inkHairline}
            />
            <Circle
              cx={HALO_WIDTH / 2}
              cy={HALO_HEIGHT / 2}
              r={48}
              style="stroke"
              strokeWidth={0.65}
              color={tokens.activePillRim}
            />
          </Canvas>
        ) : null}
        {icon ? (
          <Text
            style={[styles.icon, { color: theme.onSurface || theme.outline }]}
          >
            {icon}
          </Text>
        ) : (
          <MaterialCommunityIcons
            name="compass-outline"
            size={38}
            color={theme.primary}
          />
        )}
      </View>

      <Text style={[styles.text, { color: textColor }]}>{description}</Text>

      {actions?.length ? (
        <View style={styles.actionsCtn}>
          {actions.map(action => (
            <View key={action.title} style={styles.buttonWrapper}>
              <Button
                rippleColor={theme.rippleColor}
                onPress={action.onPress}
                icon={action.iconName}
                textColor={theme.primary}
                style={[
                  styles.actionButton,
                  {
                    backgroundColor: actionPillColors.backgroundColor,
                    borderColor: actionPillColors.borderColor,
                  },
                ]}
                mode="outlined"
              >
                {action.title}
              </Button>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
};

export default EmptyView;

const styles = StyleSheet.create({
  actionButton: {
    borderRadius: FOLIO_RADII.pill,
  },
  actionsCtn: {
    flexDirection: 'row',
    marginTop: 22,
  },
  buttonWrapper: {
    flexDirection: 'row',
    marginHorizontal: 4,
  },
  canvas: {
    height: HALO_HEIGHT,
    position: 'absolute',
    width: HALO_WIDTH,
  },
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  emblemStage: {
    alignItems: 'center',
    height: HALO_HEIGHT,
    justifyContent: 'center',
    width: HALO_WIDTH,
  },
  icon: {
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  text: {
    fontSize: 14.5,
    letterSpacing: 0.1,
    marginTop: 4,
    paddingHorizontal: 28,
    textAlign: 'center',
  },
});
