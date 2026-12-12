import React, { RefObject, useMemo } from 'react';
import { Pressable, Share, View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import * as Linking from 'expo-linking';

import { useAppSettings } from '@hooks/persisted';
import { getString } from '@i18n/translations';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';
import { showToast } from '@utils/showToast';

interface MenuProps {
  theme: ThemeColors;
  currentUrl: string;
  webView: RefObject<WebView<object> | null>;
  setMenuVisible: (value: boolean) => void;
}

const Menu: React.FC<MenuProps> = ({
  theme,
  currentUrl,
  webView,
  setMenuVisible,
}) => {
  const { top } = useSafeAreaInsets();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  return (
    <Pressable onPress={() => setMenuVisible(false)} style={styles.container}>
      <View
        accessibilityRole="menu"
        style={[
          styles.menuContainer,
          {
            top: top + 8,
            backgroundColor: tokens.chromeElevated,
            borderColor: tokens.inkHairline,
            shadowColor: tokens.shadowColor,
          },
        ]}
      >
        <Pressable
          accessibilityRole="menuitem"
          android_ripple={{ color: theme.rippleColor }}
          style={styles.menuButton}
          onPress={() => {
            setMenuVisible(false);
            webView.current?.reload();
          }}
        >
          <Text style={[styles.menuText, { color: theme.onSurface }]}>
            {getString('webview.refresh')}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="menuitem"
          android_ripple={{ color: theme.rippleColor }}
          style={styles.menuButton}
          onPress={() => {
            setMenuVisible(false);
            Share.share({ message: currentUrl });
          }}
        >
          <Text style={[styles.menuText, { color: theme.onSurface }]}>
            {getString('webview.share')}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="menuitem"
          android_ripple={{ color: theme.rippleColor }}
          style={styles.menuButton}
          onPress={() => {
            setMenuVisible(false);
            Linking.openURL(currentUrl);
          }}
        >
          <Text style={[styles.menuText, { color: theme.onSurface }]}>
            {getString('webview.openInBrowser')}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="menuitem"
          android_ripple={{ color: theme.rippleColor }}
          style={styles.menuButton}
          onPress={() => {
            setMenuVisible(false);
            webView.current?.clearCache?.(true);
            webView.current?.reload();
            showToast(getString('webview.dataDeleted'));
          }}
        >
          <Text style={[styles.menuText, { color: theme.onSurface }]}>
            {getString('webview.clearData')}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
};

export default Menu;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  menuButton: {
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  menuContainer: {
    borderCurve: 'continuous',
    borderRadius: FOLIO_RADII.button,
    borderWidth: 1,
    elevation: 6,
    minWidth: 196,
    overflow: 'hidden',
    paddingVertical: 4,
    position: 'absolute',
    right: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
  },
  menuText: {
    fontSize: 14.5,
    fontWeight: '500',
    lineHeight: 20,
  },
});
