import { Button } from '@components';
import { getString } from '@i18n/translations';
import { ChapterInfo } from '@database/types';
import { useAppSettings } from '@hooks/persisted';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { StyleSheet } from 'react-native';

interface ReadButtonProps {
  firstUnreadChapter?: ChapterInfo;
  lastRead?: ChapterInfo;
  navigateToChapter: (chapter: ChapterInfo) => void;
}

const ReadButton = ({
  firstUnreadChapter,
  lastRead,
  navigateToChapter,
}: ReadButtonProps) => {
  const { useFabForContinueReading = false } = useAppSettings();

  const targetChapter = lastRead ?? firstUnreadChapter;

  const navigateToTargetChapter = () => {
    if (targetChapter) {
      navigateToChapter(targetChapter);
    }
  };

  if (!useFabForContinueReading) {
    return targetChapter ? (
      <Animated.View entering={ZoomIn.duration(150)} style={styles.container}>
        <Button
          title={
            lastRead
              ? `${getString('novelScreen.continueReading')} ${lastRead.name}`
              : getString('novelScreen.startReadingChapters', {
                  name: targetChapter.name,
                })
          }
          onPress={navigateToTargetChapter}
          mode="contained"
        />
      </Animated.View>
    ) : null;
  } else {
    return null;
  }
};

export default ReadButton;

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    maxWidth: 840,
    padding: 16,
    width: '100%',
  },
});
