import React, { useMemo } from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { Appbar as PaperAppbar } from 'react-native-paper';
import { ThemeColors } from '../../theme/types';
import { getFolioTokens } from '@theme/folioDesignSystem';

interface AppbarProps {
  title: string;
  handleGoBack?: () => void;
  theme: ThemeColors;
  mode?: 'small' | 'medium' | 'large' | 'center-aligned';
  children?: React.ReactNode;
}

const Appbar: React.FC<AppbarProps> = ({
  title,
  handleGoBack,
  theme,
  mode = 'large',
  children,
}) => {
  const tokens = useMemo(() => getFolioTokens(theme), [theme]);

  return (
    <PaperAppbar.Header
      style={[
        styles.header,
        {
          backgroundColor: theme.surface,
          borderBottomColor: tokens.inkHairline,
        },
      ]}
      statusBarHeight={StatusBar.currentHeight ?? undefined}
      mode={mode}
    >
      {handleGoBack && (
        <PaperAppbar.BackAction
          onPress={handleGoBack}
          iconColor={theme.onSurface}
        />
      )}
      <PaperAppbar.Content
        title={title}
        titleStyle={[styles.title, { color: theme.onSurface }]}
      />
      {children}
    </PaperAppbar.Header>
  );
};

export default Appbar;

const styles = StyleSheet.create({
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontWeight: '600',
    letterSpacing: -0.25,
  },
});
