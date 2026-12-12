import React, { useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  Pressable,
  ImageSourcePropType,
} from 'react-native';
import { useAppSettings } from '@hooks/persisted';
import { getString } from '@i18n/translations';
import {
  FOLIO_RADII,
  getFolioAccentPillColors,
  getFolioTokens,
} from '@theme/folioDesignSystem';

import { ThemeColors } from '@theme/types';

interface Props {
  trackerName: string;
  icon: ImageSourcePropType;
  onPress: () => void;
  theme: ThemeColors;
}

const DiscoverCard: React.FC<Props> = ({
  theme,
  icon,
  trackerName,
  onPress,
}) => {
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const pillColors = useMemo(
    () => getFolioAccentPillColors(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  return (
    <Pressable
      accessibilityLabel={`${getString('browse')} ${trackerName}`}
      accessibilityRole="button"
      style={[
        styles.container,
        {
          backgroundColor: tokens.chromeSurface,
          borderColor: tokens.inkHairline,
        },
      ]}
      onPress={onPress}
      android_ripple={{ color: theme.rippleColor }}
    >
      <View style={[styles.flexRow, styles.mainAction]}>
        <Image
          source={icon}
          style={[styles.icon, { borderColor: tokens.inkHairline }]}
          fadeDuration={0}
        />
        <View style={styles.details}>
          <Text style={[styles.name, { color: theme.onSurface }]}>
            {trackerName}
          </Text>
        </View>
      </View>
      <View
        style={[
          styles.browsePill,
          {
            backgroundColor: pillColors.backgroundColor,
            borderColor: pillColors.borderColor,
          },
        ]}
      >
        <Text style={[styles.browseText, { color: pillColors.textColor }]}>
          {getString('browse')}
        </Text>
      </View>
    </Pressable>
  );
};

export default DiscoverCard;

const styles = StyleSheet.create({
  browsePill: {
    borderRadius: FOLIO_RADII.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  browseText: {
    fontSize: 13,
    fontWeight: '600',
  },
  container: {
    alignItems: 'center',
    borderRadius: FOLIO_RADII.button,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 14,
    marginVertical: 4,
    minHeight: 60,
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  details: {
    marginLeft: 14,
  },
  flexRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  icon: {
    borderRadius: FOLIO_RADII.chip,
    borderWidth: StyleSheet.hairlineWidth,
    height: 40,
    width: 40,
  },
  mainAction: {
    flex: 1,
  },
  name: {
    fontSize: 14.5,
    fontWeight: '600',
    lineHeight: 20,
  },
});
