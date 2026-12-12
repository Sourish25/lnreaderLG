import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

import * as Linking from 'expo-linking';
import { version } from '../../../package.json';

import { getString } from '@i18n/translations';
import { setStringAsync } from 'expo-clipboard';
import { useAppSettings, useTheme } from '@hooks/persisted';
import { FolioGlyphStage, FolioSurface, List, SafeAreaView } from '@components';
import { MoreHeader } from './components/MoreHeader';
import { AboutScreenProps } from '@navigators/types';
import {
  FOLIO_RADII,
  getFolioAccentPillColors,
} from '@theme/folioDesignSystem';
import { formatGraphicsEngineSummary } from '@theme/graphicsCapabilities';
import Config from '@env';

const GIT_HASH = Config.GIT_HASH;
const RELEASE_DATE = Config.RELEASE_DATE;
const BUILD_TYPE = Config.BUILD_TYPE;

const STAGE_FOCUS = [0.76, 0.42] as const;

const AboutScreen = ({ navigation }: AboutScreenProps) => {
  const theme = useTheme();
  const { ePaperOptimizations = false } = useAppSettings();
  const isFocused = useIsFocused();
  const pillColors = useMemo(
    () => getFolioAccentPillColors(theme ?? {}, ePaperOptimizations),
    [theme, ePaperOptimizations],
  );
  const [pulseCount, setPulseCount] = useState(0);
  const [pipelineInfo, setPipelineInfo] = useState<{
    mode: 'webgpu' | 'sksl';
    glyphCount: number;
    reason?: string | null;
  }>({ mode: 'sksl', glyphCount: 0, reason: null });

  function getBuildName() {
    if (!GIT_HASH || !RELEASE_DATE || !BUILD_TYPE) {
      return `Custom build ${version}`;
    } else {
      const localDateTime = isNaN(Number(RELEASE_DATE))
        ? RELEASE_DATE
        : new Date(Number(RELEASE_DATE)).toLocaleString();
      if (BUILD_TYPE === 'Release') {
        return `${BUILD_TYPE} ${version} (${localDateTime})`;
      }
      return `${BUILD_TYPE} ${version} (${localDateTime}) Commit: ${GIT_HASH}`;
    }
  }
  return (
    <SafeAreaView excludeTop>
      <MoreHeader
        title={getString('common.about')}
        navigation={navigation}
        theme={theme}
        goBack={true}
      />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
      >
        <List.Section>
          <List.Item
            title={getString('aboutScreen.version')}
            description={getBuildName()}
            theme={theme}
            onPress={() => {
              setStringAsync(getBuildName());
            }}
          />
          <List.Item
            title={getString('aboutScreen.whatsNew')}
            onPress={() =>
              Linking.openURL(
                `https://github.com/lnreader/lnreader/releases/tag/v${version}`,
              )
            }
            theme={theme}
          />
          <List.Divider theme={theme} />
          <List.Item
            title={getString('aboutScreen.website')}
            description="https://lnreader.app"
            onPress={() => Linking.openURL('https://lnreader.app')}
            theme={theme}
          />
          <List.Item
            title={getString('aboutScreen.discord')}
            description="https://discord.gg/QdcWN4MD63"
            onPress={() => Linking.openURL('https://discord.gg/QdcWN4MD63')}
            theme={theme}
          />
          <List.Item
            title={getString('aboutScreen.github')}
            description="https://github.com/lnreader/lnreader"
            onPress={() =>
              Linking.openURL('https://github.com/lnreader/lnreader')
            }
            theme={theme}
          />
          <List.Item
            title={getString('aboutScreen.plugins')}
            description="https://github.com/lnreader/lnreader-plugins"
            onPress={() =>
              Linking.openURL('https://github.com/lnreader/lnreader-plugins')
            }
            theme={theme}
          />
          <List.Item
            title={getString('aboutScreen.helpTranslate')}
            description="https://crowdin.com/project/lnreader"
            onPress={() =>
              Linking.openURL('https://crowdin.com/project/lnreader')
            }
            theme={theme}
          />
          <List.Item
            title={getString('aboutScreen.graphicsEngine')}
            description={formatGraphicsEngineSummary()}
            theme={theme}
          />
        </List.Section>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={getString('aboutScreen.graphicsPreviewTitle')}
          onPress={() => setPulseCount(count => count + 1)}
          style={styles.showcasePressable}
        >
          <FolioSurface
            variant="card"
            theme={theme}
            borderRadius={FOLIO_RADII.card}
            contentStyle={styles.showcaseCardContent}
          >
            <FolioGlyphStage
              theme={theme}
              active={isFocused}
              focusBias={STAGE_FOCUS}
              pulseTrigger={pulseCount}
              borderRadius={FOLIO_RADII.card}
              onPipelineReady={setPipelineInfo}
              testID="about-graphics-stage"
            />
            <View style={styles.showcaseContent}>
              <Text style={[styles.showcaseTitle, { color: theme.onSurface }]}>
                {getString('aboutScreen.graphicsPreviewTitle')}
              </Text>
              <Text
                style={[
                  styles.showcaseSubtitle,
                  { color: theme.onSurfaceVariant },
                ]}
              >
                {getString('aboutScreen.graphicsPreviewHint')}
              </Text>
              <View
                style={[
                  styles.pipelinePill,
                  {
                    backgroundColor: pillColors.backgroundColor,
                    borderColor: pillColors.borderColor,
                  },
                ]}
              >
                <Text
                  style={[styles.pipelineText, { color: pillColors.textColor }]}
                >
                  {pipelineInfo.mode === 'webgpu'
                    ? `WGSL · ${pipelineInfo.glyphCount} glyphs`
                    : pipelineInfo.reason
                      ? `SkSL · ${pipelineInfo.reason}`
                      : 'SkSL Graphite'}
                </Text>
              </View>
            </View>
          </FolioSurface>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AboutScreen;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pipelinePill: {
    alignSelf: 'flex-start',
    borderRadius: FOLIO_RADII.pill,
    borderWidth: 1,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pipelineText: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  scrollContent: {
    alignSelf: 'center',
    maxWidth: 760,
    paddingBottom: 24,
    width: '100%',
  },
  showcaseCardContent: {
    minHeight: 118,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  showcaseContent: {
    justifyContent: 'center',
  },
  showcasePressable: {
    marginBottom: 24,
    marginHorizontal: 16,
    marginTop: 4,
  },
  showcaseSubtitle: {
    fontSize: 12,
    marginTop: 3,
  },
  showcaseTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});
