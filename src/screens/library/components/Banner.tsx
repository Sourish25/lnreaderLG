import React, { useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Color from 'color';

import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import { ThemeColors } from '../../../theme/types';
import { FOLIO_RADII } from '@theme/folioDesignSystem';
import { MaterialDesignIconName } from '@type/icon';

interface Props {
  label: string;
  icon?: MaterialDesignIconName;
  backgroundColor?: string;
  textColor?: string;
  theme: ThemeColors;
}

export const Banner: React.FC<Props> = ({
  label,
  icon,
  theme,
  backgroundColor: backgroundColorProp,
  textColor: textColorProp,
}) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 600;
  const accent = backgroundColorProp ?? theme.primary ?? '#2563EB';
  const { backgroundColor, borderColor, textColor } = useMemo(() => {
    const surfaceBase = Color(theme.background ?? theme.surface ?? '#FFFFFF');
    const accentColor = Color(accent);
    const tintedFill = surfaceBase.mix(accentColor, theme.isDark ? 0.22 : 0.12);
    const hasAccessibleContrast = tintedFill.contrast(accentColor) >= 4.5;

    if (hasAccessibleContrast) {
      return {
        backgroundColor: tintedFill.hex(),
        borderColor: accentColor.alpha(0.32).string(),
        textColor: accentColor.hex(),
      };
    }

    return {
      backgroundColor: accent,
      borderColor: accentColor.alpha(0.25).string(),
      textColor: textColorProp ?? theme.onPrimary ?? '#FFFFFF',
    };
  }, [
    accent,
    textColorProp,
    theme.background,
    theme.isDark,
    theme.onPrimary,
    theme.surface,
  ]);

  return (
    <View
      style={[
        { backgroundColor, borderColor },
        styles.container,
        isTablet && {
          alignSelf: 'center',
          marginHorizontal: 0,
          maxWidth: 760,
          width: Math.min(width - 28, 760),
        },
      ]}
    >
      {icon ? (
        <MaterialCommunityIcons
          name={icon}
          color={textColor}
          size={17}
          style={styles.icon}
        />
      ) : null}
      <Text style={[{ color: textColor }, styles.bannerText]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerText: {
    fontSize: 12.5,
    fontWeight: '600',
    letterSpacing: 0.15,
  },
  container: {
    alignItems: 'center',
    borderRadius: FOLIO_RADII.button,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 4,
    marginHorizontal: 14,
    marginTop: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  icon: {
    marginRight: 8,
  },
});
