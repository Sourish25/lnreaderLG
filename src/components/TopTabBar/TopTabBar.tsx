import { StyleSheet } from 'react-native';
import {
  TabBar,
  TabBarIndicator,
  type Route,
  type TabBarProps,
} from 'react-native-tab-view';

import { useTheme } from '@hooks/persisted';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';

const INDICATOR_PILL_WIDTH = 38;

const TopTabBar = <T extends Route>({
  indicatorStyle,
  style,
  activeColor,
  ...props
}: TabBarProps<T>) => {
  const theme = useTheme();
  const tokens = getFolioTokens(theme ?? {});
  const flatIndicator = StyleSheet.flatten(indicatorStyle);
  const pillColor =
    (flatIndicator?.backgroundColor as string | undefined) ??
    activeColor ??
    theme.primary;

  return (
    <TabBar
      {...props}
      activeColor={activeColor}
      style={[
        styles.tabBar,
        {
          backgroundColor: theme.background,
          borderBottomColor: tokens.inkHairline,
        },
        style,
      ]}
      renderIndicator={indicatorProps => (
        <TabBarIndicator
          {...indicatorProps}
          width={INDICATOR_PILL_WIDTH}
          style={[
            indicatorProps.style,
            styles.indicatorPill,
            { backgroundColor: pillColor },
          ]}
        />
      )}
    />
  );
};

const styles = StyleSheet.create({
  indicatorPill: {
    borderRadius: FOLIO_RADII.pill,
    height: 3.5,
    width: INDICATOR_PILL_WIDTH,
  },
  tabBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    elevation: 0,
    shadowOpacity: 0,
  },
});

export default TopTabBar;
