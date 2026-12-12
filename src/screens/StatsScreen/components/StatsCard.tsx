import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { useAppSettings, useTheme } from '@hooks/persisted';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    borderRadius: FOLIO_RADII.card,
    borderWidth: 1,
    justifyContent: 'center',
    margin: 4,
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  value: {
    fontSize: 16,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
  },
});

export const StatsCard: React.FC<{
  label: string;
  value?: string | number;
}> = ({ label, value = 0 }) => {
  const theme = useTheme();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  if (!label) {
    return null;
  }

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: tokens.chromeSurface,
          borderColor: tokens.inkHairline,
        },
      ]}
    >
      <Text style={[styles.value, { color: theme.onSurface }]}>{value}</Text>
      <Text style={{ color: theme.onSurface }}> {label}</Text>
    </View>
  );
};
