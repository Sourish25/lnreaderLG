import { StyleSheet, Text, TextStyle, View } from 'react-native';
import React, { useState } from 'react';

import {
  useAppSettings,
  useChapterReaderSettings,
  useTheme,
} from '@hooks/persisted';
import { Slider } from '@components';
import { ChapterReaderSettings } from '@hooks/persisted/useSettings';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';

type ValueKey<T extends object> = Exclude<
  {
    [K in keyof T]: T[K] extends number ? K : never;
  }[keyof T],
  undefined
>;

interface ReaderValueChangeProps {
  labelStyle?: TextStyle | TextStyle[];
  valueChange?: number;
  label: string;
  valueKey: ValueKey<ChapterReaderSettings>;
  decimals?: number;
  min?: number;
  max?: number;
  unit?: string;
}

const ReaderValueChange: React.FC<ReaderValueChangeProps> = ({
  labelStyle,
  label,
  valueChange = 0.1,
  valueKey,
  decimals = 1,
  min = 1.3,
  max = 2,
  unit = '×',
}) => {
  const theme = useTheme();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = getFolioTokens(theme, ePaperOptimizations);
  const { setChapterReaderSettings, ...settings } = useChapterReaderSettings();
  const [dragValue, setDragValue] = useState<number>();

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text
          style={[styles.label, { color: theme.onSurfaceVariant }, labelStyle]}
        >
          {label}
        </Text>
        <View
          style={[
            styles.valuePill,
            {
              backgroundColor: tokens.chromeSurface,
              borderColor: tokens.inkHairline,
            },
          ]}
        >
          <Text style={[styles.value, { color: theme.onSurface }]}>
            {`${(dragValue ?? settings[valueKey]).toFixed(decimals)}${unit}`}
          </Text>
        </View>
      </View>
      <Slider
        value={settings[valueKey]}
        min={min}
        max={max}
        step={valueChange}
        showStops
        accessibilityLabel={label}
        onValueChange={setDragValue}
        onSlidingComplete={value => {
          setDragValue(undefined);
          setChapterReaderSettings({ [valueKey]: value });
        }}
      />
    </View>
  );
};

export default ReaderValueChange;

const styles = StyleSheet.create({
  label: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  labelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  value: {
    fontSize: 12.5,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    textAlign: 'center',
  },
  valuePill: {
    borderRadius: FOLIO_RADII.chip,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
});
