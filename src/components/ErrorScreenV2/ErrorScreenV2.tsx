import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import { useTheme } from '@hooks/persisted';
import { useAppSettings } from '@hooks/persisted/useSettings';
import {
  FOLIO_RADII,
  getFolioAccentPillColors,
} from '@theme/folioDesignSystem';
import { getErrorMessage } from '@utils/error';
import { MaterialDesignIconName } from '@type/icon';

interface ErrorScreenProps {
  error: unknown;
  actions?: {
    iconName: MaterialDesignIconName;
    title: string;
    onPress: () => void;
  }[];
}

const ErrorScreen: React.FC<ErrorScreenProps> = ({ error, actions }) => {
  const theme = useTheme();
  const { ePaperOptimizations = false } = useAppSettings();
  const pillColors = useMemo(
    () => getFolioAccentPillColors(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  return (
    <View style={styles.container}>
      <Text style={[styles.icon, { color: theme.onSurfaceVariant }]}>ಥ_ಥ</Text>
      <Text style={[styles.error, { color: theme.onSurface }]}>
        {getErrorMessage(error)}
      </Text>
      {actions?.length ? (
        <View style={styles.actionsCtn}>
          {actions.map(action => (
            <View
              key={action.title}
              style={[
                styles.buttonWrapper,
                {
                  backgroundColor: pillColors.backgroundColor,
                  borderColor: pillColors.borderColor,
                },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={action.title}
                android_ripple={{ color: theme.rippleColor }}
                onPress={action.onPress}
                style={styles.buttonCtn}
              >
                <MaterialCommunityIcons
                  name={action.iconName}
                  size={20}
                  color={pillColors.textColor}
                />
                <Text
                  style={[styles.buttonText, { color: pillColors.textColor }]}
                >
                  {action.title}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
};

export default ErrorScreen;

const styles = StyleSheet.create({
  actionsCtn: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    marginTop: 20,
  },
  buttonCtn: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  buttonWrapper: {
    borderRadius: FOLIO_RADII.button,
    borderWidth: 1,
    overflow: 'hidden',
  },
  container: {
    alignItems: 'center',
    alignSelf: 'center',
    flex: 1,
    justifyContent: 'center',
    maxWidth: 480,
    paddingHorizontal: 24,
    width: '100%',
  },
  error: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 14,
    textAlign: 'center',
  },
  icon: {
    fontSize: 44,
  },
});
