import React from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';

import FolioSurface from '@components/FolioSurface/FolioSurface';
import { useAppSettings, useTheme } from '@hooks/persisted';
import { FOLIO_RADII } from '@theme/folioDesignSystem';
import { MaterialDesignIconName } from '@type/icon';

type Action = {
  icon: MaterialDesignIconName;
  accessibilityLabel?: string;
  onPress: () => void;
};

interface ActionbarProps {
  active: boolean;
  actions: Action[];
  viewStyle?: StyleProp<ViewStyle>;
}

export const Actionbar: React.FC<ActionbarProps> = ({
  active,
  actions,
  viewStyle,
}) => {
  const theme = useTheme();
  const { reduceAppAnimations = false, ePaperOptimizations = false } =
    useAppSettings();
  const { bottom } = useSafeAreaInsets();
  const instant = reduceAppAnimations || ePaperOptimizations;

  if (!active) {
    return null;
  }

  return (
    <Animated.View
      entering={instant ? undefined : SlideInDown.duration(150)}
      exiting={instant ? undefined : SlideOutDown.duration(150)}
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          bottom: Math.max(bottom, 8),
        },
        viewStyle,
      ]}
    >
      <FolioSurface
        theme={theme}
        variant="dock"
        borderRadius={FOLIO_RADII.dock}
        ePaper={ePaperOptimizations}
        style={styles.dock}
        contentStyle={styles.dockContent}
      >
        {actions.map(({ icon, accessibilityLabel, onPress }, id) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel ?? icon}
            android_ripple={{
              radius: 28,
              color: theme.rippleColor,
              borderless: true,
            }}
            onPress={onPress}
            style={styles.actionButton}
          >
            <MaterialCommunityIcons
              name={icon}
              color={theme.onSurface}
              size={24}
            />
          </Pressable>
        ))}
      </FolioSurface>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    borderRadius: FOLIO_RADII.button,
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 44,
  },
  dock: {
    alignSelf: 'center',
    maxWidth: 560,
    minHeight: 60,
    width: '100%',
  },
  dockContent: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  wrapper: {
    alignItems: 'center',
    left: 16,
    position: 'absolute',
    right: 16,
  },
});
