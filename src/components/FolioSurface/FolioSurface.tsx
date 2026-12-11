import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  View,
  ViewProps,
  ViewStyle,
} from 'react-native';
import {
  Canvas,
  Fill,
  Group,
  LinearGradient,
  RoundedRect,
  Shader,
  rect,
  rrect,
  vec,
} from 'react-native-skia';
import Animated, {
  type SharedValue,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated';
import {
  FOLIO_RADII,
  colorToRgbaTuple,
  getFolioTokens,
} from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';
import { getFolioSurfaceEffect } from './folioShaders';

export type FolioSurfaceVariant = 'dock' | 'capsule' | 'card' | 'bar';

export interface FolioSurfaceDimensions {
  width: number;
  height: number;
}

export interface FolioSurfaceProps {
  theme: ThemeColors;
  variant?: FolioSurfaceVariant;
  borderRadius?: number;
  ePaper?: boolean;
  focusProgress?: SharedValue<number>;
  elevation?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  pointerEvents?: ViewProps['pointerEvents'];
  testID?: string;
  children?: React.ReactNode;
  renderSkiaOverlay?: (dimensions: FolioSurfaceDimensions) => React.ReactNode;
  onDimensionsChange?: (dimensions: FolioSurfaceDimensions) => void;
}

const DEFAULT_RADIUS_BY_VARIANT: Record<FolioSurfaceVariant, number> = {
  dock: FOLIO_RADII.dock,
  capsule: FOLIO_RADII.capsule,
  card: FOLIO_RADII.card,
  bar: FOLIO_RADII.chip,
};

const FolioSurface: React.FC<FolioSurfaceProps> = ({
  theme,
  variant = 'card',
  borderRadius,
  ePaper = false,
  focusProgress,
  elevation,
  style,
  contentStyle,
  pointerEvents,
  testID,
  children,
  renderSkiaOverlay,
  onDimensionsChange,
}) => {
  const [size, setSize] = useState<FolioSurfaceDimensions>({
    width: 0,
    height: 0,
  });

  const radius = borderRadius ?? DEFAULT_RADIUS_BY_VARIANT[variant];
  const resolvedElevation =
    elevation ?? (ePaper ? 0 : variant === 'dock' ? 6 : 2);
  const tokens = useMemo(() => getFolioTokens(theme, ePaper), [theme, ePaper]);
  const surfaceEffect = useMemo(
    () => (ePaper ? null : getFolioSurfaceEffect()),
    [ePaper],
  );

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      onDimensionsChange?.({ width, height });
      setSize(prev =>
        Math.abs(prev.width - width) < 0.5 &&
        Math.abs(prev.height - height) < 0.5
          ? prev
          : { width, height },
      );
    },
    [onDimensionsChange],
  );

  const topTuple = useMemo(
    () => colorToRgbaTuple(tokens.chromeTintTop),
    [tokens.chromeTintTop],
  );
  const bottomTuple = useMemo(
    () => colorToRgbaTuple(tokens.chromeTintBottom),
    [tokens.chromeTintBottom],
  );
  const accentTuple = useMemo(
    () => colorToRgbaTuple(tokens.accentGlow),
    [tokens.accentGlow],
  );
  const sheenStrength = theme.isDark ? 0.045 : 0.065;

  const surfaceConfig = useSharedValue({
    width: size.width,
    height: size.height,
    topColor: topTuple,
    bottomColor: bottomTuple,
    accentColor: accentTuple,
    sheenStrength,
  });

  useEffect(() => {
    surfaceConfig.value = {
      width: size.width,
      height: size.height,
      topColor: topTuple,
      bottomColor: bottomTuple,
      accentColor: accentTuple,
      sheenStrength,
    };
  }, [
    surfaceConfig,
    size.width,
    size.height,
    topTuple,
    bottomTuple,
    accentTuple,
    sheenStrength,
  ]);

  const shaderUniforms = useDerivedValue(() => {
    'worklet';
    const cfg = surfaceConfig.value;
    return {
      resolution: [Math.max(cfg.width, 1), Math.max(cfg.height, 1)],
      topColor: cfg.topColor,
      bottomColor: cfg.bottomColor,
      accentColor: cfg.accentColor,
      focus: focusProgress ? focusProgress.value : 0,
      sheenStrength: cfg.sheenStrength,
    };
  });

  const clipRRect = useMemo(
    () =>
      size.width > 0 && size.height > 0
        ? rrect(rect(0, 0, size.width, size.height), radius, radius)
        : undefined,
    [size.width, size.height, radius],
  );

  const canRenderCanvas = !ePaper && size.width > 0 && size.height > 0;

  return (
    <Animated.View
      testID={testID}
      onLayout={handleLayout}
      pointerEvents={pointerEvents}
      style={[
        styles.outer,
        {
          borderRadius: radius,
          backgroundColor:
            variant === 'capsule' || variant === 'dock'
              ? tokens.chromeElevated
              : tokens.chromeSurface,
          borderColor: ePaper ? tokens.inkHairline : 'transparent',
          borderWidth: ePaper ? StyleSheet.hairlineWidth : 0,
          elevation: resolvedElevation,
          shadowColor: tokens.shadowColor,
        },
        style,
      ]}
    >
      <View style={[styles.inner, { borderRadius: radius }, contentStyle]}>
        {canRenderCanvas ? (
          <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
            <Group clip={clipRRect}>
              {surfaceEffect ? (
                <Fill>
                  <Shader source={surfaceEffect} uniforms={shaderUniforms} />
                </Fill>
              ) : (
                <Fill>
                  <LinearGradient
                    start={vec(0, 0)}
                    end={vec(0, size.height)}
                    colors={[tokens.chromeTintTop, tokens.chromeTintBottom]}
                  />
                </Fill>
              )}
              {renderSkiaOverlay?.(size)}
              <RoundedRect
                x={0.5}
                y={0.5}
                width={Math.max(size.width - 1, 0)}
                height={Math.max(size.height - 1, 0)}
                r={Math.max(radius - 0.5, 0)}
                style="stroke"
                strokeWidth={1}
              >
                <LinearGradient
                  start={vec(0, 0)}
                  end={vec(0, size.height)}
                  colors={[tokens.rimTop, tokens.rimMid, tokens.rimBottom]}
                  positions={[0, 0.45, 1]}
                />
              </RoundedRect>
            </Group>
          </Canvas>
        ) : null}
        {children}
      </View>
    </Animated.View>
  );
};

export default memo(FolioSurface);

const styles = StyleSheet.create({
  inner: {
    flexGrow: 1,
    overflow: 'hidden',
  },
  outer: {
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
  },
});
