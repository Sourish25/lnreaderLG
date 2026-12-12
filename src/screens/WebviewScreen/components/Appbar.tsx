import React, { RefObject, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButtonV2 } from '@components';
import { useAppSettings } from '@hooks/persisted';
import { getString } from '@i18n/translations';
import { getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';
import WebView from 'react-native-webview';

interface AppbarProps {
  title: string;
  currentUrl: string;
  theme: ThemeColors;
  canGoBack: boolean;
  canGoForward: boolean;
  webView: RefObject<WebView<object> | null>;
  setMenuVisible: (value: boolean) => void;
  goBack: () => void;
}

const Appbar: React.FC<AppbarProps> = ({
  title,
  currentUrl,
  theme,
  canGoBack,
  canGoForward,
  webView,
  setMenuVisible,
  goBack,
}) => {
  const { top } = useSafeAreaInsets();
  const { ePaperOptimizations = false } = useAppSettings();
  const tokens = useMemo(
    () => getFolioTokens(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: top,
          backgroundColor: theme.surface,
          borderBottomColor: tokens.inkHairline,
        },
      ]}
    >
      <View style={styles.appbar}>
        <IconButtonV2
          accessibilityLabel={getString('common.close')}
          name="close"
          color={theme.onSurface}
          onPress={goBack}
          padding={12}
          theme={theme}
        />
        <View style={styles.titleContainer}>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: theme.onSurface }]}
          >
            {title}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.url, { color: theme.onSurfaceVariant }]}
          >
            {currentUrl}
          </Text>
        </View>
        <View style={styles.iconContainer}>
          <IconButtonV2
            accessibilityLabel={getString('common.back')}
            name="arrow-left"
            color={theme.onSurface}
            disabled={!canGoBack}
            onPress={() => webView.current?.goBack()}
            padding={12}
            theme={theme}
          />
          <IconButtonV2
            accessibilityLabel="Forward"
            name="arrow-right"
            color={theme.onSurface}
            disabled={!canGoForward}
            onPress={() => webView.current?.goForward()}
            padding={12}
            theme={theme}
          />
          <IconButtonV2
            accessibilityLabel="Menu"
            name="dots-vertical"
            color={theme.onSurface}
            onPress={() => setMenuVisible(true)}
            padding={12}
            theme={theme}
          />
        </View>
      </View>
    </View>
  );
};

export default Appbar;

const styles = StyleSheet.create({
  appbar: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 60,
    paddingHorizontal: 4,
  },
  container: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    width: '100%',
  },
  iconContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginLeft: 4,
  },
  title: {
    fontSize: 16.5,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 22,
  },
  titleContainer: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
    paddingHorizontal: 8,
  },
  url: {
    fontSize: 12,
    lineHeight: 16,
  },
});
