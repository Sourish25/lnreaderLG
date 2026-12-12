import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { IconButton } from 'react-native-paper';

import { useAppSettings } from '@hooks/persisted/useSettings';
import {
  FOLIO_RADII,
  getFolioAccentPillColors,
} from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';

interface ErrorAction {
  name: string;
  icon: string;
  onPress: () => void;
}

interface ErrorViewProps {
  errorName: string;
  actions: ErrorAction[];
  theme: ThemeColors;
}

export const ErrorView = ({ errorName, actions, theme }: ErrorViewProps) => {
  const { ePaperOptimizations = false } = useAppSettings();
  const pillColors = useMemo(
    () => getFolioAccentPillColors(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  return (
    <View style={styles.emptyViewContainer}>
      <Text style={[styles.emptyViewIcon, { color: theme.onSurfaceVariant }]}>
        ಥ_ಥ
      </Text>
      <Text style={[styles.emptyViewText, { color: theme.onSurface }]}>
        {errorName}
      </Text>
      <View style={styles.actionsRow}>
        {actions.map(action => (
          <View
            key={action.name}
            style={[
              styles.actionContainer,
              {
                backgroundColor: pillColors.backgroundColor,
                borderColor: pillColors.borderColor,
              },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={action.name}
              android_ripple={{ color: theme.rippleColor, borderless: false }}
              onPress={action.onPress}
              style={styles.actionPressable}
            >
              <IconButton
                icon={action.icon}
                iconColor={pillColors.textColor}
                size={20}
                style={styles.iconButton}
              />
              <Text
                style={[styles.actionText, { color: pillColors.textColor }]}
              >
                {action.name}
              </Text>
            </Pressable>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  actionContainer: {
    borderRadius: FOLIO_RADII.button,
    borderWidth: 1,
    overflow: 'hidden',
  },
  actionPressable: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 100,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    marginTop: 20,
  },
  emptyViewContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    flex: 1,
    justifyContent: 'center',
    maxWidth: 480,
    paddingHorizontal: 24,
    width: '100%',
  },
  emptyViewIcon: {
    fontSize: 45,
  },
  emptyViewText: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
    marginTop: 12,
    textAlign: 'center',
  },
  iconButton: {
    height: 24,
    margin: 0,
    width: 24,
  },
});
