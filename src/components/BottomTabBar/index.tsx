import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  I18nManager,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Badge, Text } from 'react-native-paper';
import { LinearGradient, RoundedRect, vec } from 'react-native-skia';
import {
  useDerivedValue,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import FolioSurface, {
  type FolioSurfaceDimensions,
} from '@components/FolioSurface/FolioSurface';
import { useAppSettings } from '@hooks/persisted/useSettings';
import {
  FOLIO_RADII,
  FOLIO_SPRINGS,
  getFolioTokens,
} from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';

interface CustomBottomTabBarProps extends BottomTabBarProps {
  theme: ThemeColors;
  showLabelsInNav: boolean;
  renderIcon: ({
    color,
    route,
  }: {
    route: { name: string };
    color: string;
  }) => React.ReactNode;
}

const DOCK_PADDING_X = 6;
const PILL_INSET_X = 3;
const PILL_INSET_Y = 5;

function CustomBottomTabBar({
  navigation,
  state,
  descriptors,
  insets,
  theme,
  showLabelsInNav,
  renderIcon,
}: CustomBottomTabBarProps) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 600;
  const { reduceAppAnimations = false, ePaperOptimizations = false } =
    useAppSettings();
  const instant = reduceAppAnimations || ePaperOptimizations;
  const tokens = useMemo(
    () => getFolioTokens(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  const routeCount = Math.max(state.routes.length, 1);
  const [dockWidthPx, setDockWidthPx] = useState(0);
  const animatedIndex = useSharedValue(state.index);
  const dockGlow = useSharedValue(0);

  useEffect(() => {
    if (instant) {
      animatedIndex.value = state.index;
      dockGlow.value = 0;
      return;
    }
    animatedIndex.value = withSpring(state.index, FOLIO_SPRINGS.capsule);
    dockGlow.value = withSequence(
      withTiming(0.85, { duration: 130 }),
      withTiming(0, { duration: 420 }),
    );
  }, [state.index, instant, animatedIndex, dockGlow]);

  const dockHeight = showLabelsInNav ? 66 : 62;
  const pillHeight = dockHeight - PILL_INSET_Y * 2;
  const pillRadius = pillHeight / 2;
  const slotWidth = Math.max(dockWidthPx - DOCK_PADDING_X * 2, 0) / routeCount;
  const pillWidth = Math.max(slotWidth - PILL_INSET_X * 2, 0);

  const layoutConfig = useSharedValue({
    slotWidth,
    routeCount,
    isRTL: I18nManager.isRTL,
  });

  useEffect(() => {
    layoutConfig.value = {
      slotWidth,
      routeCount,
      isRTL: I18nManager.isRTL,
    };
  }, [layoutConfig, slotWidth, routeCount]);

  const pillX = useDerivedValue(() => {
    'worklet';
    const cfg = layoutConfig.value;
    const visualIndex = cfg.isRTL
      ? cfg.routeCount - 1 - animatedIndex.value
      : animatedIndex.value;
    return DOCK_PADDING_X + visualIndex * cfg.slotWidth + PILL_INSET_X;
  });

  const handleDimensionsChange = useCallback(
    (dimensions: FolioSurfaceDimensions) => {
      setDockWidthPx(prev =>
        Math.abs(prev - dimensions.width) < 0.5 ? prev : dimensions.width,
      );
    },
    [],
  );

  const renderSkiaPill = useCallback(
    () => (
      <>
        <RoundedRect
          x={pillX}
          y={PILL_INSET_Y}
          width={pillWidth}
          height={pillHeight}
          r={pillRadius}
        >
          <LinearGradient
            start={vec(0, PILL_INSET_Y)}
            end={vec(0, PILL_INSET_Y + pillHeight)}
            colors={[tokens.activePillTop, tokens.activePillBottom]}
          />
        </RoundedRect>
        <RoundedRect
          x={pillX}
          y={PILL_INSET_Y + 0.5}
          width={pillWidth}
          height={Math.max(pillHeight - 1, 0)}
          r={pillRadius}
          style="stroke"
          strokeWidth={1}
          color={tokens.activePillRim}
        />
      </>
    ),
    [
      pillX,
      pillWidth,
      pillHeight,
      pillRadius,
      tokens.activePillTop,
      tokens.activePillBottom,
      tokens.activePillRim,
    ],
  );

  return (
    <View
      style={[
        styles.tray,
        {
          backgroundColor: theme.background,
          paddingBottom: Math.max(insets?.bottom || 0, 10),
        },
      ]}
    >
      <FolioSurface
        theme={theme}
        variant="dock"
        borderRadius={FOLIO_RADII.dock}
        ePaper={ePaperOptimizations}
        focusProgress={dockGlow}
        onDimensionsChange={handleDimensionsChange}
        renderSkiaOverlay={renderSkiaPill}
        style={[
          styles.dockOuter,
          isTablet && styles.dockTablet,
          { height: dockHeight },
        ]}
        contentStyle={styles.dockInner}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : (options.title ?? route.name);
          const isFocused = state.index === index;
          const showLabel = (showLabelsInNav || isFocused) && label;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const iconColor = isFocused
            ? theme.onSecondaryContainer
            : theme.onSurfaceVariant;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              testID={options.tabBarButtonTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.pressable}
            >
              {ePaperOptimizations && isFocused ? (
                <View
                  pointerEvents="none"
                  style={[
                    styles.epaperIndicator,
                    {
                      backgroundColor: tokens.activePillTop,
                      borderColor: tokens.activePillRim,
                    },
                  ]}
                />
              ) : null}

              <View
                style={[
                  styles.iconWrap,
                  {
                    transform: [
                      { scale: isFocused ? 1.04 : 0.96 },
                      { translateY: isFocused && showLabel ? -0.5 : 0 },
                    ],
                  },
                ]}
              >
                {renderIcon({ color: iconColor, route })}
                {options.tabBarBadge != null ? (
                  <Badge
                    style={[
                      styles.badge,
                      { backgroundColor: theme.error, color: theme.onError },
                      options.tabBarBadgeStyle,
                    ]}
                  >
                    {options.tabBarBadge}
                  </Badge>
                ) : null}
              </View>

              {showLabel ? (
                <Text
                  style={[
                    styles.label,
                    {
                      color: isFocused
                        ? theme.onSecondaryContainer
                        : theme.onSurfaceVariant,
                      fontWeight: isFocused ? '600' : '500',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {label}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </FolioSurface>
    </View>
  );
}

export default CustomBottomTabBar;
export type { CustomBottomTabBarProps };

const styles = StyleSheet.create({
  badge: {
    end: -10,
    position: 'absolute',
    top: -4,
  },
  dockInner: {
    flexDirection: 'row',
    paddingHorizontal: DOCK_PADDING_X,
  },
  dockOuter: {
    width: '100%',
  },
  dockTablet: {
    alignSelf: 'center',
    maxWidth: 580,
  },
  epaperIndicator: {
    borderRadius: FOLIO_RADII.pill,
    borderWidth: StyleSheet.hairlineWidth,
    bottom: PILL_INSET_Y,
    left: PILL_INSET_X,
    position: 'absolute',
    right: PILL_INSET_X,
    top: PILL_INSET_Y,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.2,
    lineHeight: 14,
    marginTop: 2,
    textAlign: 'center',
  },
  pressable: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 4,
    position: 'relative',
  },
  tray: {
    paddingHorizontal: 14,
    paddingTop: 6,
  },
});
