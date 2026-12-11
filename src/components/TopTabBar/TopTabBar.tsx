import { StyleSheet } from 'react-native';
import { TabBar, type Route, type TabBarProps } from 'react-native-tab-view';

const TopTabBar = <T extends Route>({
  indicatorStyle,
  style,
  ...props
}: TabBarProps<T>) => (
  <TabBar
    {...props}
    style={[styles.tabBar, style]}
    indicatorStyle={[styles.primaryIndicator, indicatorStyle]}
  />
);

const styles = StyleSheet.create({
  primaryIndicator: {
    borderRadius: 99,
    height: 3.5,
    marginHorizontal: 'auto',
    width: '52%',
  },
  tabBar: {
    elevation: 0,
    shadowOpacity: 0,
  },
});

export default TopTabBar;
