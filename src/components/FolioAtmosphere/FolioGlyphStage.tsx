import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AppState,
  type LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {
  Canvas,
  Fill,
  Group,
  Image as SkiaImage,
  Shader,
  rect,
  vec,
} from 'react-native-skia';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';

import { getFolioAtmosphereEffect } from '@components/FolioSurface/folioShaders';
import { useEPaperOptimizations } from '@hooks/persisted/useEPaperOptimizations';
import { useAppSettings } from '@hooks/persisted/useSettings';
import { colorToRgbaTuple } from '@theme/folioDesignSystem';
import type { ThemeColors } from '@theme/types';
import {
  createFolioWebGpuScene,
  getFolioWebGpuFallbackReason,
} from './folioWebGpuField';

export interface FolioGlyphStageProps {
  theme: ThemeColors;
  animated?: boolean;
  active?: boolean;
  focusBias?: readonly [number, number];
  pulseTrigger?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  onPipelineReady?: (info: {
    mode: 'webgpu' | 'sksl';
    glyphCount: number;
    reason?: string | null;
  }) => void;
}

const MAX_RENDER_WIDTH = 520;
const DEFAULT_FOCUS_BIAS = [0.72, 0.38] as const;

const FolioGlyphStage: React.FC<FolioGlyphStageProps> = ({
  theme,
  animated,
  active = true,
  focusBias = DEFAULT_FOCUS_BIAS,
  pulseTrigger = 0,
  borderRadius = 0,
  style,
  testID,
  onPipelineReady,
}) => {
  const { reduceAppAnimations = false } = useAppSettings();
  const { ePaperOptimizations = false } = useEPaperOptimizations();
  const shouldAnimate =
    animated ?? (!reduceAppAnimations && !ePaperOptimizations);

  const [focusX, focusY] = focusBias;
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [appStateActive, setAppStateActive] = useState(
    () => AppState.currentState === 'active',
  );

  useEffect(() => {
    const subscription = AppState.addEventListener?.('change', nextState => {
      setAppStateActive(nextState === 'active');
    });
    return () => subscription?.remove?.();
  }, []);

  const atmosphereEffect = useMemo(
    () => (ePaperOptimizations ? null : getFolioAtmosphereEffect()),
    [ePaperOptimizations],
  );

  const webGpuScene = useMemo(() => {
    if (size.width <= 0 || size.height <= 0 || ePaperOptimizations) {
      return null;
    }

    const scale = Math.min(1.25, MAX_RENDER_WIDTH / size.width);
    const renderWidth = Math.max(1, Math.round(size.width * scale));
    const renderHeight = Math.max(1, Math.round(size.height * scale));

    const scene = createFolioWebGpuScene(
      renderWidth,
      renderHeight,
      theme.primary ?? '#3B82F6',
      theme.onSurface ?? (theme.isDark ? '#F4F4F5' : '#18181B'),
      Boolean(theme.isDark),
    );
    scene?.renderFrame(0.42, 0, DEFAULT_FOCUS_BIAS[0], DEFAULT_FOCUS_BIAS[1]);
    return scene;
  }, [
    ePaperOptimizations,
    size.height,
    size.width,
    theme.isDark,
    theme.onSurface,
    theme.primary,
  ]);

  const redrawTick = useSharedValue(0);
  const shaderTime = useSharedValue(0.42);
  const pulseRef = useRef(0);
  const pulseTimerRef = useRef(pulseTrigger);
  const onPipelineReadyRef = useRef(onPipelineReady);

  useEffect(() => {
    onPipelineReadyRef.current = onPipelineReady;
  }, [onPipelineReady]);

  useEffect(() => {
    if (pulseTrigger !== pulseTimerRef.current) {
      pulseTimerRef.current = pulseTrigger;
      pulseRef.current = 1;
    }
  }, [pulseTrigger]);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    const roundedW = Math.round(width);
    const roundedH = Math.round(height);
    setSize(prev =>
      prev.width === roundedW && prev.height === roundedH
        ? prev
        : { width: roundedW, height: roundedH },
    );
  }, []);

  useEffect(() => {
    return () => {
      webGpuScene?.dispose();
    };
  }, [webGpuScene]);

  useEffect(() => {
    if (size.width <= 0 || size.height <= 0 || ePaperOptimizations) {
      return;
    }

    if (webGpuScene) {
      webGpuScene.renderFrame(0.42, 0, focusX, focusY);
      onPipelineReadyRef.current?.({
        mode: 'webgpu',
        glyphCount: webGpuScene.glyphCount,
        reason: null,
      });
    } else {
      const fallbackReason = getFolioWebGpuFallbackReason();
      onPipelineReadyRef.current?.({
        mode: 'sksl',
        glyphCount: 0,
        reason: fallbackReason === 'no-shared-device' ? null : fallbackReason,
      });
    }
  }, [
    ePaperOptimizations,
    focusX,
    focusY,
    size.height,
    size.width,
    webGpuScene,
  ]);

  const canAnimate = shouldAnimate && active && appStateActive;

  useEffect(() => {
    if (!canAnimate || (!webGpuScene && !atmosphereEffect)) {
      return;
    }

    let rafId = 0;
    const startMs = Date.now();
    let frameIndex = 0;

    const tick = () => {
      const elapsed = (Date.now() - startMs) * 0.001 + 0.42;
      if (pulseRef.current > 0.005) {
        pulseRef.current *= 0.93;
      } else {
        pulseRef.current = 0;
      }

      if (webGpuScene) {
        webGpuScene.renderFrame(elapsed, pulseRef.current, focusX, focusY);
      } else {
        shaderTime.value = elapsed;
      }

      frameIndex = (frameIndex + 1) % 2;
      redrawTick.value = frameIndex;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [
    atmosphereEffect,
    canAnimate,
    focusX,
    focusY,
    redrawTick,
    shaderTime,
    webGpuScene,
  ]);

  const dimWidth = useSharedValue(size.width);
  const dimHeight = useSharedValue(size.height);
  const accentTuple = useMemo(
    () => colorToRgbaTuple(theme.primary, '#3B82F6'),
    [theme.primary],
  );
  const inkTuple = useMemo(
    () =>
      colorToRgbaTuple(theme.onSurface, theme.isDark ? '#F4F4F5' : '#18181B'),
    [theme.isDark, theme.onSurface],
  );
  const isDarkFlag = theme.isDark ? 1 : 0;

  useEffect(() => {
    dimWidth.value = size.width;
    dimHeight.value = size.height;
  }, [dimHeight, dimWidth, size.height, size.width]);

  const redrawOpacity = useDerivedValue(() => 1 - redrawTick.value * 0.0005);

  const uniforms = useDerivedValue(() => ({
    resolution: vec(Math.max(dimWidth.value, 1), Math.max(dimHeight.value, 1)),
    accentColor: accentTuple,
    inkColor: inkTuple,
    time: shaderTime.value,
    isDark: isDarkFlag,
  }));

  const showCanvas = size.width > 0 && size.height > 0 && !ePaperOptimizations;

  return (
    <View
      onLayout={handleLayout}
      pointerEvents="none"
      testID={testID}
      style={[
        styles.container,
        borderRadius > 0 && { borderRadius, overflow: 'hidden' },
        style,
      ]}
    >
      {showCanvas ? (
        <Canvas style={StyleSheet.absoluteFill}>
          {webGpuScene ? (
            <Group opacity={redrawOpacity}>
              <SkiaImage
                image={webGpuScene.image}
                rect={rect(0, 0, size.width, size.height)}
                fit="cover"
              />
            </Group>
          ) : atmosphereEffect ? (
            <Fill>
              <Shader source={atmosphereEffect} uniforms={uniforms} />
            </Fill>
          ) : null}
        </Canvas>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
});

export default memo(FolioGlyphStage);
