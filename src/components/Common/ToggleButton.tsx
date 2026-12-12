import React from 'react';
import { View, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import { useAppSettings } from '@hooks/persisted/useSettings';
import { ThemeColors } from '../../theme/types';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { MaterialDesignIconName } from '@type/icon';
import { Pressable } from 'react-native-gesture-handler';

const getToggleButtonPressableStyle = (
  selected: boolean,
  theme: ThemeColors,
  disabled?: boolean,
  ePaperOptimizations = false,
) => {
  const tokens = getFolioTokens(theme, ePaperOptimizations);
  return {
    opacity: disabled ? 0.55 : 1,
    backgroundColor: selected ? tokens.activePillTop : tokens.chromeSurface,
    borderColor: selected ? tokens.activePillRim : tokens.inkHairline,
    borderWidth: StyleSheet.hairlineWidth,
  };
};

interface ToggleButtonProps {
  icon: MaterialDesignIconName;
  selected: boolean;
  theme: ThemeColors;
  color?: string;
  onPress: () => void;
  disabled?: boolean;
}

export const ToggleButton: React.FC<ToggleButtonProps> = ({
  icon,
  selected,
  theme,
  color,
  onPress,
  disabled,
}) => {
  const { ePaperOptimizations = false } = useAppSettings();
  return (
    <View style={styles.toggleButtonContainer}>
      <Pressable
        android_ripple={{ color: theme.rippleColor }}
        style={[
          styles.toggleButtonPressable,
          getToggleButtonPressableStyle(
            selected,
            theme,
            disabled,
            ePaperOptimizations,
          ),
        ]}
        onPress={onPress}
        disabled={disabled}
        accessibilityState={{ disabled }}
      >
        <MaterialCommunityIcons
          name={icon}
          color={
            selected
              ? theme.onSecondaryContainer
              : color
                ? color
                : theme.onSurface
          }
          size={24}
        />
      </Pressable>
    </View>
  );
};

interface ToggleColorButtonProps {
  selected: boolean;
  backgroundColor: string;
  textColor: string;
  theme: ThemeColors;
  onPress: () => void;
}

export const ToggleColorButton: React.FC<ToggleColorButtonProps> = ({
  selected,
  backgroundColor,
  textColor,
  theme,
  onPress,
}) => {
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = getFolioTokens(theme, ePaperOptimizations);
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      android_ripple={{ color: theme.rippleColor, foreground: true }}
      style={[
        styles.toggleColorButtonContainer,
        {
          borderColor: selected ? theme.primary : tokens.inkHairline,
        },
      ]}
      onPress={onPress}
    >
      <View
        style={[
          styles.toggleColorButtonSwatch,
          {
            backgroundColor,
            borderColor: tokens.inkHairline,
            borderWidth: StyleSheet.hairlineWidth,
          },
        ]}
      >
        <MaterialCommunityIcons
          name={selected ? 'check' : 'format-color-text'}
          color={textColor}
          size={22}
        />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  toggleButtonContainer: {
    borderRadius: FOLIO_RADII.chip,
    overflow: 'hidden',
    marginHorizontal: 5,
  },
  toggleButtonPressable: {
    alignItems: 'center',
    borderRadius: FOLIO_RADII.chip,
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  toggleColorButtonContainer: {
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 2,
    height: 48,
    justifyContent: 'center',
    marginHorizontal: 4,
    overflow: 'hidden',
    width: 48,
  },
  toggleColorButtonSwatch: {
    alignItems: 'center',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
});
