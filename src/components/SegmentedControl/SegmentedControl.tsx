import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  GestureResponderEvent,
  I18nManager,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import { LinearGradient, RoundedRect, vec } from 'react-native-skia';
import {
  useDerivedValue,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import FolioSurface, {
  type FolioSurfaceDimensions,
} from '@components/FolioSurface/FolioSurface';
import { useAppSettings } from '@hooks/persisted/useSettings';
import { FOLIO_SPRINGS, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';

export interface SegmentedControlOption<T extends string = string> {
  value: T;
  label: string;
  icon?: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
}

export interface SegmentedControlProps<T extends string = string> {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T, event: GestureResponderEvent) => void;
  theme: ThemeColors;
  showCheckIcon?: boolean;
  showLabels?: boolean;
}

const TRACK_HEIGHT = 42;
const TRACK_PADDING = 3;
const THUMB_HEIGHT = TRACK_HEIGHT - TRACK_PADDING * 2;
const THUMB_RADIUS = THUMB_HEIGHT / 2;

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  theme,
  showCheckIcon = true,
  showLabels = true,
}: SegmentedControlProps<T>) {
  const { reduceAppAnimations = false, ePaperOptimizations = false } =
    useAppSettings();
  const instant = reduceAppAnimations || ePaperOptimizations;
  const tokens = useMemo(
    () => getFolioTokens(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  const count = Math.max(options.length, 1);
  const selectedIndex = Math.max(
    options.findIndex(option => option.value === value),
    0,
  );

  const [trackWidthPx, setTrackWidthPx] = useState(0);
  const animatedIndex = useSharedValue(selectedIndex);

  useEffect(() => {
    animatedIndex.value = instant
      ? selectedIndex
      : withSpring(selectedIndex, FOLIO_SPRINGS.capsule);
  }, [selectedIndex, instant, animatedIndex]);

  const handleTrackDimensions = useCallback(
    (dimensions: FolioSurfaceDimensions) => {
      setTrackWidthPx(prev =>
        Math.abs(prev - dimensions.width) < 0.5 ? prev : dimensions.width,
      );
    },
    [],
  );

  const thumbWidth = Math.max(trackWidthPx - TRACK_PADDING * 2, 0) / count;

  const layoutConfig = useSharedValue({
    thumbWidth,
    count,
    isRTL: I18nManager.isRTL,
  });

  useEffect(() => {
    layoutConfig.value = {
      thumbWidth,
      count,
      isRTL: I18nManager.isRTL,
    };
  }, [layoutConfig, thumbWidth, count]);

  const thumbX = useDerivedValue(() => {
    'worklet';
    const cfg = layoutConfig.value;
    const visualIndex = cfg.isRTL
      ? cfg.count - 1 - animatedIndex.value
      : animatedIndex.value;
    return TRACK_PADDING + visualIndex * cfg.thumbWidth;
  });

  const renderThumbOverlay = useCallback(
    () => (
      <>
        <RoundedRect
          x={thumbX}
          y={TRACK_PADDING}
          width={thumbWidth}
          height={THUMB_HEIGHT}
          r={THUMB_RADIUS}
        >
          <LinearGradient
            start={vec(0, TRACK_PADDING)}
            end={vec(0, TRACK_PADDING + THUMB_HEIGHT)}
            colors={[tokens.activePillTop, tokens.activePillBottom]}
          />
        </RoundedRect>
        <RoundedRect
          x={thumbX}
          y={TRACK_PADDING + 0.5}
          width={thumbWidth}
          height={Math.max(THUMB_HEIGHT - 1, 0)}
          r={THUMB_RADIUS}
          style="stroke"
          strokeWidth={1}
          color={tokens.activePillRim}
        />
      </>
    ),
    [
      thumbX,
      thumbWidth,
      tokens.activePillTop,
      tokens.activePillBottom,
      tokens.activePillRim,
    ],
  );

  return (
    <FolioSurface
      theme={theme}
      variant="bar"
      borderRadius={TRACK_HEIGHT / 2}
      elevation={1}
      ePaper={ePaperOptimizations}
      onDimensionsChange={handleTrackDimensions}
      renderSkiaOverlay={renderThumbOverlay}
      style={styles.container}
      contentStyle={styles.trackContent}
    >
      {options.map(option => {
        const isSelected = value === option.value;
        const textColor = isSelected
          ? theme.onSecondaryContainer
          : theme.onSurfaceVariant || theme.onSurface;

        return (
          <View key={option.value} style={styles.segment}>
            {ePaperOptimizations && isSelected ? (
              <View
                pointerEvents="none"
                style={[
                  styles.epaperThumb,
                  {
                    backgroundColor: theme.secondaryContainer,
                    borderColor: tokens.activePillRim,
                  },
                ]}
              />
            ) : null}
            <Pressable
              accessibilityLabel={option.label}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              style={styles.segmentPressable}
              onPress={e => onChange(option.value, e)}
              android_ripple={{
                color: theme.rippleColor,
                borderless: true,
              }}
            >
              {showCheckIcon && isSelected && (
                <MaterialCommunityIcons
                  name="check"
                  size={16}
                  color={textColor}
                  style={styles.checkIcon}
                />
              )}
              {option.icon && (!isSelected || !showCheckIcon) && (
                <MaterialCommunityIcons
                  name={option.icon}
                  size={17}
                  color={textColor}
                  style={showLabels ? styles.icon : undefined}
                />
              )}
              {showLabels ? (
                <Text
                  numberOfLines={1}
                  style={[
                    styles.segmentText,
                    {
                      color: textColor,
                      fontWeight: isSelected ? '600' : '500',
                    },
                  ]}
                >
                  {option.label}
                </Text>
              ) : null}
            </Pressable>
          </View>
        );
      })}
    </FolioSurface>
  );
}

const styles = StyleSheet.create({
  checkIcon: {
    marginRight: 6,
  },
  container: {
    height: TRACK_HEIGHT,
  },
  epaperThumb: {
    borderRadius: THUMB_RADIUS,
    borderWidth: StyleSheet.hairlineWidth,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  icon: {
    marginRight: 6,
  },
  segment: {
    flex: 1,
    position: 'relative',
  },
  segmentPressable: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  segmentText: {
    fontSize: 13.5,
    letterSpacing: 0.1,
  },
  trackContent: {
    flexDirection: 'row',
    padding: TRACK_PADDING,
  },
});
