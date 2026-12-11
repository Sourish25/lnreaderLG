import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import { ThemeColors } from '../../../theme/types';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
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
  const tokens = useMemo(() => getFolioTokens(theme ?? {}), [theme]);
  const backgroundColor = backgroundColorProp ?? theme.primary;
  const textColor = textColorProp ?? theme.onPrimary;
  return (
    <View
      style={[
        { backgroundColor, borderColor: tokens.rimTop },
        styles.container,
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
    fontSize: 12,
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
    paddingVertical: 6,
  },
  icon: {
    marginRight: 8,
  },
});
