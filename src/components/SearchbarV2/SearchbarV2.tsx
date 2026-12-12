import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  StyleSheet,
  TextInput,
  useWindowDimensions,
  type TextInputInstance,
} from 'react-native';
import { Pressable } from 'react-native-gesture-handler';
import { useSharedValue, withSpring } from 'react-native-reanimated';

import IconButtonV2 from '../IconButtonV2/IconButtonV2';
import Menu from '../Menu';
import FolioSurface from '../FolioSurface/FolioSurface';
import { ThemeColors } from '../../theme/types';
import { MaterialDesignIconName } from '@type/icon';
import { getString } from '@i18n/translations';
import { useAppSettings } from '@hooks/persisted/useSettings';
import {
  FOLIO_RADII,
  FOLIO_SPRINGS,
  getFolioTokens,
} from '@theme/folioDesignSystem';

export interface RightIcon {
  accessibilityLabel?: string;
  iconName: MaterialDesignIconName;
  color?: string;
  onPress: () => void;
}

interface MenuButton {
  title: string;
  onPress: () => void;
}

interface SearcbarProps {
  searchText: string;
  placeholder: string;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void;
  leftIcon: MaterialDesignIconName;
  rightIcons?: readonly RightIcon[];
  menuButtons?: MenuButton[];
  handleBackAction?: () => void;
  clearSearchbar: () => void;
  onLeftIconPress?: () => void;
  theme: ThemeColors;
}

const Searchbar: React.FC<SearcbarProps> = ({
  searchText,
  placeholder,
  onChangeText,
  onSubmitEditing,
  leftIcon,
  rightIcons,
  menuButtons,
  handleBackAction,
  clearSearchbar,
  onLeftIconPress,
  theme,
}) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 600;
  const { reduceAppAnimations = false, ePaperOptimizations = false } =
    useAppSettings();
  const instant = reduceAppAnimations || ePaperOptimizations;
  const tokens = useMemo(
    () => getFolioTokens(theme, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );

  const searchbarRef = useRef<TextInputInstance>(null);
  const focusSearchbar = () => searchbarRef.current?.focus();
  const [extraMenu, showExtraMenu] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const focusProgress = useSharedValue(0);

  useEffect(() => {
    const target = isFocused ? 1 : 0;
    focusProgress.value = instant
      ? target
      : withSpring(target, FOLIO_SPRINGS.press);
  }, [isFocused, instant, focusProgress]);

  const handleFocus = useCallback(() => setIsFocused(true), []);
  const handleBlur = useCallback(() => setIsFocused(false), []);

  return (
    <FolioSurface
      theme={theme}
      variant="capsule"
      borderRadius={FOLIO_RADII.capsule}
      ePaper={ePaperOptimizations}
      focusProgress={focusProgress}
      style={[
        styles.searchbarContainer,
        isTablet && {
          alignSelf: 'center',
          marginHorizontal: 0,
          maxWidth: 760,
          width: Math.min(width - 28, 760),
        },
      ]}
      contentStyle={styles.surfaceInner}
    >
      <Pressable
        accessible={false}
        onPress={focusSearchbar}
        android_ripple={{ color: theme.rippleColor }}
        style={styles.searchbar}
      >
        <IconButtonV2
          accessibilityLabel={
            handleBackAction
              ? getString('common.back')
              : getString('common.search')
          }
          name={handleBackAction ? 'arrow-left' : leftIcon}
          color={theme.onSurface}
          padding={10}
          onPress={() => {
            if (handleBackAction) {
              handleBackAction();
            } else if (onLeftIconPress) {
              onLeftIconPress();
            }
          }}
          theme={theme}
        />

        <TextInput
          accessibilityLabel={placeholder}
          ref={searchbarRef}
          style={[styles.textInput, { color: theme.onSurface }]}
          placeholder={placeholder}
          placeholderTextColor={theme.onSurfaceVariant}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmitEditing}
          value={searchText}
        />
        {searchText !== '' ? (
          <IconButtonV2
            accessibilityLabel={getString('common.clear')}
            name="close"
            color={theme.onSurface}
            padding={10}
            onPress={clearSearchbar}
            theme={theme}
          />
        ) : null}
        {rightIcons?.map((icon, index) => (
          <IconButtonV2
            accessibilityLabel={icon.accessibilityLabel}
            key={index}
            name={icon.iconName}
            color={icon.color || theme.onSurface}
            padding={10}
            onPress={icon.onPress}
            theme={theme}
          />
        ))}
        {menuButtons?.length ? (
          <Menu
            visible={extraMenu}
            onDismiss={() => showExtraMenu(false)}
            anchor={
              <IconButtonV2
                accessibilityLabel={getString('common.moreOptions')}
                name="dots-vertical"
                color={theme.onSurface}
                padding={10}
                onPress={() => showExtraMenu(true)}
                theme={theme}
              />
            }
            contentStyle={{
              backgroundColor: tokens.chromeElevated,
            }}
          >
            {menuButtons.map((button, index) => (
              <Menu.Item
                key={index}
                title={button.title}
                style={{ backgroundColor: tokens.chromeElevated }}
                titleStyle={{
                  color: theme.onSurface,
                }}
                onPress={() => {
                  showExtraMenu(false);
                  setTimeout(() => {
                    button.onPress();
                  }, 0);
                }}
              />
            ))}
          </Menu>
        ) : null}
      </Pressable>
    </FolioSurface>
  );
};

export default memo(Searchbar);

const styles = StyleSheet.create({
  searchbar: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 6,
  },
  searchbarContainer: {
    marginBottom: 10,
    marginHorizontal: 14,
    marginTop: 8,
    minHeight: 54,
    zIndex: 1,
  },
  surfaceInner: {
    flexDirection: 'row',
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    letterSpacing: -0.1,
    marginHorizontal: 6,
  },
});
