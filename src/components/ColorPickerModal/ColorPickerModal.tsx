import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Color from 'color';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';

import { TextInput } from 'react-native-paper';
import { Dialog } from '@components';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '../../theme/types';
import { getString } from '@i18n/translations';

interface ColorPickerModalProps {
  visible: boolean;
  title: string;
  color: string;
  onSubmit: (val: string | undefined) => void;
  closeModal: () => void;
  theme: ThemeColors;
  showAccentColors?: boolean;
}

const ACCENT_COLORS = [
  '#EF5350',
  '#EC407A',
  '#AB47BC',
  '#7E57C2',
  '#5C6BC0',
  '#42A5F5',
  '#29B6FC',
  '#26C6DA',
  '#26A69A',
  '#66BB6A',
  '#9CCC65',
  '#D4E157',
  '#FFEE58',
  '#FFCA28',
  '#FFA726',
  '#FF7043',
  '#8D6E63',
  '#BDBDBD',
  '#78909C',
  '#000000',
];

const ColorPickerModal: React.FC<ColorPickerModalProps> = ({
  theme,
  color,
  title,
  onSubmit,
  closeModal,
  visible,
  showAccentColors,
}) => {
  const [draft, setDraft] = useState<string>();
  const [error, setError] = useState<string | null>();
  const text = draft ?? color;
  const tokens = useMemo(() => getFolioTokens(theme), [theme]);

  const onDismiss = () => {
    closeModal();
    setDraft(undefined);
    setError(null);
  };

  const onSubmitEditing = () => {
    const re = /^#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})$/i;

    if (text.match(re)) {
      onSubmit(text);
      onDismiss();
    } else {
      setError('Enter a valid hex color code');
    }
  };
  const onReset = () => {
    onSubmit(undefined);
    onDismiss();
  };

  return (
    <Dialog.Root visible={visible} onDismiss={onDismiss}>
      <Dialog.Title>{title}</Dialog.Title>
      {showAccentColors ? (
        <Dialog.ScrollArea>
          <FlatList
            contentContainerStyle={styles.colorList}
            data={ACCENT_COLORS}
            numColumns={4}
            keyExtractor={item => item}
            renderItem={({ item }) => {
              const isSelected = text.toLowerCase() === item.toLowerCase();
              const checkColor = Color(item).isDark() ? '#FFFFFF' : '#18181B';
              return (
                <View
                  style={[
                    styles.item,
                    {
                      backgroundColor: item,
                      borderColor: isSelected
                        ? theme.onSurface
                        : tokens.inkHairline,
                      borderWidth: isSelected ? 2 : StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={item}
                    accessibilityState={{ selected: isSelected }}
                    style={styles.swatchButton}
                    android_ripple={{
                      color: theme.rippleColor,
                    }}
                    onPress={() => {
                      onSubmit(item);
                      onDismiss();
                    }}
                  >
                    {isSelected ? (
                      <MaterialCommunityIcons
                        name="check"
                        size={20}
                        color={checkColor}
                      />
                    ) : null}
                  </Pressable>
                </View>
              );
            }}
          />
        </Dialog.ScrollArea>
      ) : null}
      <Dialog.Content>
        <TextInput
          value={text}
          placeholder="Hex Color Code (E.g. #3399FF)"
          onChangeText={val => {
            setDraft(val);
            if (error) {
              setError(null);
            }
          }}
          onSubmitEditing={onSubmitEditing}
          mode="outlined"
          theme={{ colors: { ...theme } }}
          underlineColor={theme.outline}
          dense
          error={Boolean(error)}
        />
        {error ? (
          <Text style={[styles.errorText, { color: theme.error }]}>
            {error}
          </Text>
        ) : null}
      </Dialog.Content>
      <Dialog.Actions>
        <Dialog.Action title={getString('common.reset')} onPress={onReset} />
        <Dialog.Action
          title={getString('common.save')}
          onPress={onSubmitEditing}
        />
      </Dialog.Actions>
    </Dialog.Root>
  );
};

export default ColorPickerModal;

const styles = StyleSheet.create({
  colorList: {
    paddingHorizontal: 20,
    paddingVertical: 4,
  },
  errorText: {
    fontSize: 12.5,
    paddingTop: 8,
  },
  item: {
    borderRadius: FOLIO_RADII.chip,
    flex: 1 / 4,
    height: 44,
    marginHorizontal: 4,
    marginVertical: 4,
    overflow: 'hidden',
  },
  swatchButton: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
});
