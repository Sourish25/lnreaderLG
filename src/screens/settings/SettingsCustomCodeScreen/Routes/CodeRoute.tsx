import { Button, TextInput } from '@components';
import { Row } from '@components/Common';
import { ToggleButton } from '@components/Common/ToggleButton';
import {
  StyleSheet,
  useWindowDimensions,
  type ScrollViewInstance,
} from 'react-native';
import { getString } from '@i18n/translations';
import React from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { Text } from 'react-native-paper';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import CodeInput from '../Components/CodeInput';
import { showToast } from '@utils/showToast';
import { useChapterReaderSettings, useTheme } from '@hooks/persisted';
import { useKeyboardHeight } from '@hooks/common/useKeyboardHeight';

type CodeRouteProps = {
  language?: 'css' | 'js';
  snippetIndex?: number;
  jumpTo: (key: string) => void;
  editingSnippet?: {
    index: number;
    isJS: boolean;
  } | null;
  onSnippetSaved?: () => void;
};

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

type CodeRouteFormProps = {
  isEditing: boolean;
  editIndex?: number;
  editIsJS: boolean;
  jumpTo: (key: string) => void;
  onSnippetSaved?: () => void;
};

const CodeRouteForm = ({
  isEditing,
  editIndex,
  editIsJS,
  jumpTo,
  onSnippetSaved,
}: CodeRouteFormProps) => {
  const theme = useTheme();
  const { height: windowHeight } = useWindowDimensions();
  const {
    codeSnippetsJS,
    codeSnippetsCSS,
    setChapterReaderSettings: setSettings,
  } = useChapterReaderSettings();
  const [error, setError] = React.useState({ title: false, code: false });
  const [language, setLanguage] = React.useState<'js' | 'css'>(
    isEditing ? (editIsJS ? 'js' : 'css') : 'js',
  );

  const snippets = language === 'js' ? codeSnippetsJS : codeSnippetsCSS;
  const snippet =
    editIndex === undefined || editIndex === -1 ? null : snippets[editIndex];

  const [title, setTitle] = React.useState<string>(() => snippet?.name ?? '');
  const [code, setCode] = React.useState<string>(() => snippet?.code ?? '');

  const keyboardHeight = useKeyboardHeight();

  const scrollViewRef = React.useRef<ScrollViewInstance>(null);
  const editorScrollSink = React.useRef<((y: number) => void) | null>(null);

  const maxHeightScrollView = useAnimatedStyle(() => {
    return {
      maxHeight: windowHeight - keyboardHeight - 26,
    };
  }, [windowHeight, keyboardHeight]);

  const colors = React.useMemo(
    () => ({
      colors: theme,
    }),
    [theme],
  );

  const save = React.useCallback(() => {
    setError({ title: false, code: false });
    if (!code.trim() || !title.trim()) {
      setError({ title: !title.trim(), code: !code.trim() });
      return;
    }

    const settingKey = language === 'js' ? 'codeSnippetsJS' : 'codeSnippetsCSS';

    if (isEditing && editIndex !== undefined && editIndex !== -1) {
      const nextSnippets = snippets.map((item, idx) =>
        idx === editIndex ? { ...item, name: title, code } : item,
      );
      setSettings({ [settingKey]: nextSnippets });
      showToast('Snippet updated successfully');
      onSnippetSaved?.();
      return;
    }

    const nextSnippets = [
      ...snippets,
      {
        name: title,
        code,
        active: true,
        lang: language,
      },
    ];
    setSettings({ [settingKey]: nextSnippets });
    showToast('Snippet saved successfully');
    jumpTo('first');
  }, [
    language,
    snippets,
    title,
    code,
    setSettings,
    jumpTo,
    isEditing,
    editIndex,
    onSnippetSaved,
  ]);

  return (
    <AnimatedScrollView
      ref={scrollViewRef}
      style={[styles.container, maxHeightScrollView]}
      contentContainerStyle={styles.tabletColumn}
      scrollEventThrottle={16}
      onScroll={e => {
        editorScrollSink.current?.(e.nativeEvent.contentOffset.y);
      }}
    >
      <Row verticalSpacing={8}>
        <Text theme={colors} style={styles.text}>
          {'Select CSS or JS'}
        </Text>
        <ToggleButton
          theme={theme}
          icon="language-css3"
          selected={language === 'css'}
          onPress={() => setLanguage('css')}
          disabled={isEditing}
        />
        <ToggleButton
          theme={theme}
          icon="language-javascript"
          selected={language === 'js'}
          onPress={() => setLanguage('js')}
          disabled={isEditing}
        />
      </Row>

      <TextInput
        placeholder={'Snippet name'}
        defaultValue={title}
        onChangeText={setTitle}
        style={styles.snippetName}
        error={error.title}
      />

      <CodeInput
        language={language}
        code={code}
        setCode={setCode}
        error={error.code}
        scrollSink={editorScrollSink}
      />

      <Row verticalSpacing={8}>
        <Button
          style={styles.button}
          title={getString('common.save')}
          mode="contained"
          onPress={save}
        />
      </Row>
    </AnimatedScrollView>
  );
};

const CodeRoute = ({
  language: dLang,
  snippetIndex,
  jumpTo,
  editingSnippet,
  onSnippetSaved,
}: CodeRouteProps) => {
  const isEditing = editingSnippet !== null && editingSnippet !== undefined;
  const editIndex = isEditing ? editingSnippet.index : snippetIndex;
  const editIsJS = isEditing ? editingSnippet.isJS : dLang === 'js';

  return (
    <CodeRouteForm
      key={`${isEditing ? 'edit' : 'new'}-${editIndex ?? -1}-${editIsJS ? 'js' : 'css'}`}
      isEditing={isEditing}
      editIndex={editIndex}
      editIsJS={editIsJS}
      jumpTo={jumpTo}
      onSnippetSaved={onSnippetSaved}
    />
  );
};

export default React.memo(CodeRoute);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  tabletColumn: {
    alignSelf: 'center',
    maxWidth: 760,
    width: '100%',
  },
  text: {
    flex: 1,
  },
  button: {
    marginHorizontal: 8,
    flexBasis: '40%',
    flex: 1,
  },
  snippetName: {
    marginTop: 8,
    marginBottom: 16,
  },
});
