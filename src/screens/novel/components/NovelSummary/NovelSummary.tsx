import { getString } from '@i18n/translations';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { ThemeColors } from '@theme/types';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';

interface NovelSummaryProps {
  summary: string;
  isExpanded: boolean;
  theme: ThemeColors;
}

const NovelSummary: React.FC<NovelSummaryProps> = ({
  summary,
  isExpanded,
  theme,
}) => {
  const textColor = theme.onSurfaceVariant;

  const [expanded, setExpanded] = useState(isExpanded);
  const toggleExpanded = () => {
    if (summary) {
      setExpanded(!expanded);
    }
  };

  const tokens = useMemo(() => getFolioTokens(theme), [theme]);
  const fadeColors = useMemo(
    () => ['transparent', theme.background] as const,
    [theme.background],
  );
  const bottom = expanded ? 0 : 2;
  const containerBottomPadding = expanded ? 28 : 10;

  return (
    <Pressable
      style={[
        styles.summaryContainer,
        { paddingBottom: containerBottomPadding },
      ]}
      onPress={toggleExpanded}
    >
      <Text
        style={[styles.summaryText, { color: textColor }]}
        numberOfLines={expanded ? Number.MAX_SAFE_INTEGER : 3}
      >
        {summary || getString('novelScreen.noSummary')}
      </Text>
      {summary ? (
        <View style={[styles.iconContainer, { bottom }]}>
          {!expanded ? (
            <LinearGradient colors={fadeColors} style={styles.fadeScrim} />
          ) : null}
          <View
            style={[
              styles.chevronPill,
              {
                backgroundColor: tokens.chromeElevated,
                borderColor: tokens.inkHairline,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={expanded ? 'chevron-up' : 'chevron-down'}
              color={theme.onBackground}
              size={20}
            />
          </View>
        </View>
      ) : null}
    </Pressable>
  );
};

export default NovelSummary;

const styles = StyleSheet.create({
  chevronPill: {
    alignItems: 'center',
    borderRadius: FOLIO_RADII.pill,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 1,
  },
  fadeScrim: {
    bottom: 0,
    height: 28,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  iconContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  summaryContainer: {
    alignSelf: 'center',
    marginBottom: 8,
    maxWidth: 840,
    padding: 16,
    paddingTop: 8,
    width: '100%',
  },
  summaryText: {
    fontSize: 14,
    lineHeight: 21,
  },
});
