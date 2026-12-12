import { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  GestureResponderEvent,
} from 'react-native';
import { overlay } from 'react-native-paper';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';

interface ThemePickerProps {
  theme: ThemeColors;
  currentTheme: ThemeColors;
  onPress: (event: GestureResponderEvent) => void;
  horizontal?: boolean;
  isDark?: boolean;
  cardWidth?: number;
}

const DEFAULT_CARD_WIDTH = 95;
const CARD_ASPECT_RATIO = 140 / 95;

export const ThemePicker = ({
  theme,
  currentTheme,
  onPress,
  horizontal = false,
  cardWidth = DEFAULT_CARD_WIDTH,
}: ThemePickerProps) => {
  const isSelected = currentTheme.id === theme.id;
  const tokens = useMemo(() => getFolioTokens(theme ?? {}), [theme]);
  const cardDimensions = useMemo(
    () => ({
      width: cardWidth,
      height: Math.round(cardWidth * CARD_ASPECT_RATIO),
    }),
    [cardWidth],
  );

  return (
    <View style={[styles.container, horizontal && styles.horizontalContainer]}>
      <View
        style={[
          styles.card,
          cardDimensions,
          isSelected ? styles.selectedCard : styles.unselectedCard,
          {
            borderColor: isSelected ? theme.primary : tokens.inkHairline,
            backgroundColor: theme.background,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={theme.name}
          accessibilityState={{ selected: isSelected }}
          style={styles.flex1}
          onPress={onPress}
        >
          {currentTheme.id !== theme.id ? null : (
            <MaterialCommunityIcons
              name="check"
              color={theme.onPrimary}
              size={15}
              style={[styles.checkIcon, { backgroundColor: theme.primary }]}
            />
          )}
          <View
            style={[
              styles.topBar,
              {
                backgroundColor: overlay(2, theme.surface),
              },
            ]}
          >
            <View
              style={[
                styles.topBarAccent,
                { backgroundColor: theme.onSurface },
              ]}
            />
          </View>
          <View style={styles.content}>
            <View
              style={[
                styles.titleBar,
                { backgroundColor: theme.onSurfaceVariant },
              ]}
            />
            <View style={styles.row}>
              <View
                style={[styles.rowAccent, { backgroundColor: theme.onSurface }]}
              />
              <View
                style={[
                  styles.rowAccentSmall,
                  { backgroundColor: theme.primary },
                ]}
              />
            </View>
            <View style={styles.row}>
              <View
                style={[
                  styles.rowAccentShort,
                  { backgroundColor: theme.onSurfaceVariant },
                ]}
              />
              <View
                style={[
                  styles.rowAccentShort,
                  styles.marginLeft,
                  { backgroundColor: theme.onSurfaceVariant },
                ]}
              />
            </View>
          </View>
          <View
            style={[
              styles.bottomBar,
              {
                backgroundColor: tokens.chromeElevated,
                borderColor: tokens.rimTop,
              },
            ]}
          >
            <View style={styles.bottomBarContent}>
              <View
                style={[
                  styles.dot,
                  styles.opacityDot,
                  { backgroundColor: theme.onSurface },
                ]}
              />
              <View style={[styles.dot, { backgroundColor: theme.primary }]} />
              <View
                style={[
                  styles.dot,
                  styles.opacityDot,
                  { backgroundColor: theme.onSurface },
                ]}
              />
            </View>
          </View>
        </Pressable>
      </View>
      <Text
        style={[
          styles.themeName,
          isSelected && styles.selectedThemeName,
          { color: isSelected ? currentTheme.primary : currentTheme.onSurface },
        ]}
      >
        {theme.name}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 8,
  },
  horizontalContainer: {
    width: undefined,
    paddingBottom: 0,
  },
  card: {
    borderRadius: FOLIO_RADII.card,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  selectedCard: {
    borderWidth: 2.5,
  },
  unselectedCard: {
    borderWidth: 1,
  },
  flex1: {
    flex: 1,
  },
  checkIcon: {
    position: 'absolute',
    top: 5,
    end: 5,
    borderRadius: FOLIO_RADII.pill,
    padding: 1.6,
    zIndex: 1,
  },
  topBar: {
    height: 20,
    justifyContent: 'center',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
  },
  topBarAccent: {
    width: '55%',
    maxWidth: 44,
    height: 10,
    marginStart: 8,
    borderRadius: FOLIO_RADII.pill,
  },
  content: {
    padding: 8,
  },
  titleBar: {
    height: 18,
    borderRadius: FOLIO_RADII.chip,
  },
  row: {
    alignItems: 'center',
    paddingVertical: 4,
    flexDirection: 'row',
  },
  rowAccent: {
    flex: 1,
    height: 10,
    maxWidth: 44,
    borderRadius: FOLIO_RADII.pill,
  },
  rowAccentSmall: {
    flexShrink: 0,
    height: 10,
    width: 16,
    marginStart: 4,
    borderRadius: FOLIO_RADII.pill,
  },
  rowAccentShort: {
    flex: 1,
    height: 10,
    maxWidth: 24,
    borderRadius: FOLIO_RADII.pill,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 6,
    left: 8,
    right: 8,
    height: 20,
    borderRadius: FOLIO_RADII.pill,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
  },
  bottomBarContent: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 10,
  },
  dot: {
    height: 10,
    width: 10,
    borderRadius: FOLIO_RADII.pill,
  },
  opacityDot: {
    opacity: 0.54,
  },
  themeName: {
    fontSize: 12,
    paddingVertical: 4,
  },
  selectedThemeName: {
    fontWeight: '700',
  },
  marginLeft: { marginStart: 4 },
});
