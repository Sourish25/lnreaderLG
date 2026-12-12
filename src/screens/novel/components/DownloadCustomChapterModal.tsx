import { useState } from 'react';
import { StyleSheet, View, TextInput } from 'react-native';

import { IconButton } from 'react-native-paper';
import { FOLIO_RADII, getFolioTokens } from '@theme/folioDesignSystem';
import { ThemeColors } from '@theme/types';
import { getString } from '@i18n/translations';
import { Dialog } from '@components';

interface DownloadCustomChapterModalProps {
  theme: ThemeColors;
  hideModal: () => void;
  modalVisible: boolean;
  /** Downloads the next `amount` unread, undownloaded chapters. */
  downloadChapters: (amount: number) => void;
}

const DownloadCustomChapterModal = ({
  theme,
  hideModal,
  modalVisible,
  downloadChapters,
}: DownloadCustomChapterModalProps) => {
  const [text, setText] = useState(0);
  const tokens = getFolioTokens(theme);

  const onDismiss = () => {
    hideModal();
    setText(0);
  };

  const onSubmit = () => {
    hideModal();
    downloadChapters(text);
  };

  const onChangeText = (txt: string) => {
    if (Number(txt) >= 0) {
      setText(Number(txt));
    }
  };

  return (
    <Dialog.Root visible={modalVisible} onDismiss={onDismiss}>
      <Dialog.Title>
        {getString('novelScreen.download.customAmount')}
      </Dialog.Title>
      <Dialog.Content>
        <View style={styles.row}>
          <IconButton
            icon="chevron-double-left"
            animated
            size={24}
            iconColor={theme.primary}
            style={styles.stepButton}
            onPress={() => {
              if (text > 9) {
                setText(prevState => prevState - 10);
              }
            }}
          />
          <IconButton
            icon="chevron-left"
            animated
            size={24}
            iconColor={theme.primary}
            style={styles.stepButton}
            onPress={() => {
              if (text > 0) {
                setText(prevState => prevState - 1);
              }
            }}
          />
          <TextInput
            value={text.toString()}
            style={[
              {
                color: theme.onSurface,
                borderColor: tokens.inkHairline,
                backgroundColor: tokens.chromeSurface,
              },
              styles.input,
            ]}
            keyboardType="numeric"
            onChangeText={onChangeText}
            onSubmitEditing={onSubmit}
          />
          <IconButton
            icon="chevron-right"
            animated
            size={24}
            iconColor={theme.primary}
            style={styles.stepButton}
            onPress={() => setText(prevState => prevState + 1)}
          />
          <IconButton
            icon="chevron-double-right"
            animated
            size={24}
            iconColor={theme.primary}
            style={styles.stepButton}
            onPress={() => setText(prevState => prevState + 10)}
          />
        </View>
      </Dialog.Content>
      <Dialog.Actions>
        <Dialog.Action title={getString('common.cancel')} onPress={onDismiss} />
        <Dialog.Action
          title={getString('libraryScreen.bottomSheet.display.download')}
          onPress={onSubmit}
        />
      </Dialog.Actions>
    </Dialog.Root>
  );
};

export default DownloadCustomChapterModal;

const styles = StyleSheet.create({
  input: {
    borderRadius: FOLIO_RADII.chip,
    borderWidth: StyleSheet.hairlineWidth,
    marginHorizontal: 4,
    minHeight: 44,
    minWidth: 56,
    paddingHorizontal: 12,
    textAlign: 'center',
  },
  row: { alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  stepButton: {
    borderRadius: 22,
    height: 44,
    margin: 2,
    width: 44,
  },
});
