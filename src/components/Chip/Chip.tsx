import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Color from 'color';

import { ThemeColors } from '../../theme/types';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';

interface ChipProps {
  label: string;
  theme: ThemeColors;
}

const Chip: React.FC<ChipProps> = ({ label, theme }) => {
  const tokens = useMemo(() => getFolioTokens(theme), [theme]);
  const backgroundColor = useMemo(
    () =>
      Color(theme.secondaryContainer ?? tokens.chromeSurface)
        .alpha(0.75)
        .string(),
    [theme.secondaryContainer, tokens.chromeSurface],
  );

  return (
    <View
      style={[
        styles.chipContainer,
        {
          backgroundColor,
          borderColor: tokens.inkHairline,
        },
      ]}
    >
      <Pressable
        android_ripple={{ color: theme.rippleColor }}
        style={styles.pressable}
      >
        <Text
          style={[
            styles.label,
            {
              color: theme.onSecondaryContainer,
            },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </View>
  );
};

export default Chip;

const styles = StyleSheet.create({
  chipContainer: {
    borderRadius: FOLIO_RADII.chip,
    borderWidth: 1,
    height: 32,
    marginEnd: 8,
    overflow: 'hidden',
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
  pressable: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
});
