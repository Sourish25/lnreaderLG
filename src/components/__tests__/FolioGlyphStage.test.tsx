import { Fragment } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { act, fireEvent, render, screen } from '@test-utils';
import { Skia } from 'react-native-skia';
import {
  adoptTexture,
  GPUBufferUsage,
  GPUShaderStage,
  GPUTextureUsage,
} from 'react-native-webgpu';
import FolioGlyphStage, {
  createFolioWebGpuScene,
  FOLIO_GLYPH_INSTANCE_COUNT,
} from '@components/FolioAtmosphere';
import AboutScreen from '@screens/more/About';
import { PluginsTab } from '@screens/StatsScreen/PluginsTab';
import { TimeTab } from '@screens/StatsScreen/TimeTab';
import { getSharedWebGPUDevice } from '@theme/graphicsCapabilities';
import type { ThemeColors } from '@theme/types';

dayjs.extend(duration);

const mockTheme = {
  isDark: false,
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surface2: '#F4F4F5',
  onSurface: '#18181B',
  onSurfaceVariant: '#52525B',
  onSurfaceDisabled: 'rgba(24, 24, 27, 0.38)',
  primary: '#2563EB',
  onPrimary: '#FFFFFF',
  secondary: '#0EA5E9',
  secondaryContainer: '#DBEAFE',
  onSecondaryContainer: '#1E3A8A',
  outlineVariant: '#D4D4D8',
  rippleColor: 'rgba(37, 99, 235, 0.12)',
} as ThemeColors;

let mockEPaperEnabled = false;
const mockDevice = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: jest.fn(),
  useIsFocused: () => true,
  useNavigation: () => ({ navigate: jest.fn(), setOptions: jest.fn() }),
  useRoute: () => ({ params: {} }),
}));

jest.mock('@hooks/persisted', () => ({
  useTheme: () => mockTheme,
  useAppSettings: () => ({
    reduceAppAnimations: false,
    ePaperOptimizations: mockEPaperEnabled,
  }),
}));

jest.mock('@hooks/persisted/useSettings', () => ({
  useAppSettings: () => ({
    reduceAppAnimations: false,
    ePaperOptimizations: mockEPaperEnabled,
  }),
}));

jest.mock('@hooks/persisted/useEPaperOptimizations', () => ({
  useEPaperOptimizations: () => ({
    ePaperOptimizations: mockEPaperEnabled,
  }),
}));

jest.mock('@i18n/translations', () => ({
  getString: (key: string) => key,
}));

jest.mock('@theme/graphicsCapabilities', () => ({
  getSharedWebGPUDevice: () => mockDevice(),
  formatGraphicsEngineSummary: () =>
    'Skia Graphite (Vulkan/core) · WebGPU ready',
}));

jest.mock('@env', () => ({
  GIT_HASH: 'abc123',
  RELEASE_DATE: '2026-12-11',
  BUILD_TYPE: 'Debug',
}));

jest.mock('@plugins/pluginManager', () => ({
  getPlugin: () => undefined,
}));

jest.mock('@hooks/persisted/useUserAgent', () => ({
  getUserAgent: () => 'LNReader',
}));

jest.mock('@screens/novel/NovelContext', () => ({
  NovelContextProvider: ({ children }: { children: React.ReactNode }) =>
    children,
}));

jest.mock('react-native-safe-area-context', () => {
  const ReactModule = require('react');
  const { View } = jest.requireActual('react-native');
  const frame = { height: 844, width: 390, x: 0, y: 0 };
  const insets = { bottom: 0, left: 0, right: 0, top: 0 };
  return {
    SafeAreaFrameContext: ReactModule.createContext(frame),
    SafeAreaInsetsContext: ReactModule.createContext(insets),
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
    SafeAreaView: ({ children, ...props }: { children: React.ReactNode }) =>
      ReactModule.createElement(View, props, children),
    initialWindowMetrics: { frame, insets },
    useSafeAreaFrame: () => frame,
    useSafeAreaInsets: () => insets,
  };
});

describe('FolioGlyphStage and WebGPU glyph pipeline', () => {
  beforeEach(() => {
    mockEPaperEnabled = false;
    mockDevice.mockReset();
    mockDevice.mockReturnValue(null);
  });

  it('falls back cleanly to SkSL when shared WebGPU device is unavailable', () => {
    const onPipelineReady = jest.fn();

    render(
      <FolioGlyphStage
        theme={mockTheme}
        onPipelineReady={onPipelineReady}
        testID="folio-stage"
      />,
      { wrapper: Fragment },
    );

    fireEvent(screen.getByTestId('folio-stage'), 'layout', {
      nativeEvent: { layout: { width: 320, height: 140 } },
    });

    expect(onPipelineReady).toHaveBeenCalledWith({
      mode: 'sksl',
      glyphCount: 0,
      reason: null,
    });
  });

  it('skips GPU pipeline setup when ePaper optimizations are enabled', () => {
    mockEPaperEnabled = true;
    const onPipelineReady = jest.fn();

    render(
      <FolioGlyphStage
        theme={mockTheme}
        onPipelineReady={onPipelineReady}
        testID="folio-stage"
      />,
      { wrapper: Fragment },
    );

    fireEvent(screen.getByTestId('folio-stage'), 'layout', {
      nativeEvent: { layout: { width: 320, height: 140 } },
    });

    expect(onPipelineReady).not.toHaveBeenCalled();
  });

  it('pauses requestAnimationFrame when inactive or backgrounded and resumes when active', () => {
    let appStateHandler: ((state: AppStateStatus) => void) | undefined;
    AppState.currentState = 'active';
    const appStateSpy = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_event, handler) => {
        appStateHandler = handler;
        return { remove: jest.fn() };
      });
    const rafSpy = jest
      .spyOn(globalThis, 'requestAnimationFrame')
      .mockImplementation(() => 101);
    const cafSpy = jest
      .spyOn(globalThis, 'cancelAnimationFrame')
      .mockImplementation(() => {});

    try {
      const { rerender } = render(
        <FolioGlyphStage
          theme={mockTheme}
          active={false}
          testID="folio-stage"
        />,
        { wrapper: Fragment },
      );

      fireEvent(screen.getByTestId('folio-stage'), 'layout', {
        nativeEvent: { layout: { width: 320, height: 140 } },
      });
      expect(rafSpy).not.toHaveBeenCalled();

      rerender(
        <FolioGlyphStage theme={mockTheme} active testID="folio-stage" />,
      );
      expect(rafSpy).toHaveBeenCalledTimes(1);

      act(() => appStateHandler?.('background'));
      expect(cafSpy).toHaveBeenCalledWith(101);

      act(() => appStateHandler?.('active'));
      expect(rafSpy).toHaveBeenCalledTimes(2);
    } finally {
      appStateSpy.mockRestore();
      rafSpy.mockRestore();
      cafSpy.mockRestore();
    }
  });

  it('builds Paragraph atlas and renders instanced WGSL pass when WebGPU is ready', () => {
    const draw = jest.fn();
    const end = jest.fn();
    const setBindGroup = jest.fn();
    const setPipeline = jest.fn();
    const submit = jest.fn();
    const writeBuffer = jest.fn();
    const destroyTex = jest.fn();
    const destroyAtlas = jest.fn();
    const destroyBuf = jest.fn();
    const disposeImage = jest.fn();
    const disposeSurface = jest.fn();
    const disposeSnapshot = jest.fn();
    const disposeParagraph = jest.fn();

    const paragraph = {
      layout: jest.fn(),
      getHeight: jest.fn(() => 24),
      paint: jest.fn(),
      dispose: disposeParagraph,
    };
    // Mirrors react-native-skia's JsiSkParagraphBuilder (no dispose method).
    const builder = {
      addText: jest.fn().mockReturnThis(),
      build: jest.fn(() => paragraph),
    };
    const offscreenSurface = {
      getCanvas: () => ({ clear: jest.fn() }),
      flush: jest.fn(),
      makeImageSnapshot: jest.fn(() => ({ dispose: disposeSnapshot })),
      dispose: disposeSurface,
    };

    const origSurface = Skia.Surface;
    const origBuilder = Skia.ParagraphBuilder;
    const origImage = Skia.Image;
    const origColor = Skia.Color;
    const origGlobals = {
      GPUBufferUsage: (globalThis as Record<string, unknown>).GPUBufferUsage,
      GPUTextureUsage: (globalThis as Record<string, unknown>).GPUTextureUsage,
      GPUShaderStage: (globalThis as Record<string, unknown>).GPUShaderStage,
    };

    try {
      (Skia as unknown as Record<string, unknown>).Surface = {
        MakeOffscreen: jest.fn(() => offscreenSurface),
      };
      (Skia as unknown as Record<string, unknown>).ParagraphBuilder = {
        Make: jest.fn(() => builder),
      };
      (Skia as unknown as Record<string, unknown>).Image = {
        MakeGPUTextureFromImage: jest.fn(() => 42n),
        MakeFromGPUTexture: jest.fn(() => ({ dispose: disposeImage })),
      };
      (Skia as unknown as Record<string, unknown>).Color = jest.fn(
        () => new Float32Array([1, 1, 1, 1]),
      );

      // Populate constants if Jest mock stripped runtime WebGPU globals
      if (typeof GPUBufferUsage === 'undefined') {
        (globalThis as Record<string, unknown>).GPUBufferUsage = {
          UNIFORM: 64,
          COPY_DST: 8,
        };
      }
      if (typeof GPUTextureUsage === 'undefined') {
        (globalThis as Record<string, unknown>).GPUTextureUsage = {
          RENDER_ATTACHMENT: 16,
          TEXTURE_BINDING: 4,
        };
      }
      if (typeof GPUShaderStage === 'undefined') {
        (globalThis as Record<string, unknown>).GPUShaderStage = {
          VERTEX: 1,
          FRAGMENT: 2,
        };
      }

      const atlasView = { label: 'atlas' };
      const targetView = { label: 'target' };
      (adoptTexture as jest.Mock | undefined)?.mockReturnValue?.({
        createView: () => atlasView,
        destroy: destroyAtlas,
      });

      const webgpuModule = require('react-native-webgpu');
      webgpuModule.adoptTexture = jest.fn(() => ({
        createView: () => atlasView,
        destroy: destroyAtlas,
      }));
      webgpuModule.GPUBufferUsage = { UNIFORM: 64, COPY_DST: 8 };
      webgpuModule.GPUTextureUsage = {
        RENDER_ATTACHMENT: 16,
        TEXTURE_BINDING: 4,
      };
      webgpuModule.GPUShaderStage = { VERTEX: 1, FRAGMENT: 2 };

      mockDevice.mockReturnValue({
        createTexture: jest.fn(() => ({
          createView: () => targetView,
          destroy: destroyTex,
        })),
        createBuffer: jest.fn(() => ({ destroy: destroyBuf })),
        createShaderModule: jest.fn(() => ({})),
        createBindGroupLayout: jest.fn(() => ({})),
        createPipelineLayout: jest.fn(() => ({})),
        createRenderPipeline: jest.fn(() => ({})),
        createSampler: jest.fn(() => ({})),
        createBindGroup: jest.fn(() => ({})),
        createCommandEncoder: jest.fn(() => ({
          beginRenderPass: () => ({
            setBindGroup,
            setPipeline,
            draw,
            end,
          }),
          finish: () => ({}),
        })),
        queue: { writeBuffer, submit },
      });

      expect(getSharedWebGPUDevice()).not.toBeNull();
      const scene = createFolioWebGpuScene(
        320,
        140,
        '#2563EB',
        '#18181B',
        false,
      );
      expect(scene).not.toBeNull();
      expect(scene?.atlasReady).toBe(true);
      expect(scene?.glyphCount).toBe(FOLIO_GLYPH_INSTANCE_COUNT);

      scene?.renderFrame(1.25, 0.5, 0.72, 0.38);
      expect(writeBuffer).toHaveBeenCalledTimes(1);
      expect(draw).toHaveBeenCalledWith(3, 1);
      expect(draw).toHaveBeenCalledWith(6, FOLIO_GLYPH_INSTANCE_COUNT);
      expect(submit).toHaveBeenCalledTimes(1);

      scene?.dispose();
      expect(disposeImage).toHaveBeenCalledTimes(1);
      expect(destroyTex).toHaveBeenCalledTimes(1);
      expect(destroyAtlas).toHaveBeenCalledTimes(1);
      expect(destroyBuf).toHaveBeenCalledTimes(1);
    } finally {
      (Skia as unknown as Record<string, unknown>).Surface = origSurface;
      (Skia as unknown as Record<string, unknown>).ParagraphBuilder =
        origBuilder;
      (Skia as unknown as Record<string, unknown>).Image = origImage;
      (Skia as unknown as Record<string, unknown>).Color = origColor;
      (globalThis as Record<string, unknown>).GPUBufferUsage =
        origGlobals.GPUBufferUsage;
      (globalThis as Record<string, unknown>).GPUTextureUsage =
        origGlobals.GPUTextureUsage;
      (globalThis as Record<string, unknown>).GPUShaderStage =
        origGlobals.GPUShaderStage;
    }
  });
});

describe('AboutScreen Showcase and TimeTab Folio controls', () => {
  it('renders interactive Folio showcase card on AboutScreen', () => {
    const navigation = { goBack: jest.fn() } as never;

    render(<AboutScreen navigation={navigation} route={{} as never} />, {
      wrapper: Fragment,
    });

    const showcaseButton = screen.getByRole('button', {
      name: 'aboutScreen.graphicsPreviewTitle',
    });
    expect(showcaseButton).toBeTruthy();
    expect(screen.getByText('SkSL Graphite')).toBeTruthy();

    fireEvent.press(showcaseButton);
    expect(screen.getByTestId('about-graphics-stage')).toBeTruthy();
  });

  it('toggles between Novels and Categories in TimeTab', () => {
    render(
      <TimeTab
        theme={mockTheme}
        stats={{
          totalTimeSpent: 3600000,
          topNovelsByTimeSpent: [
            {
              id: 1,
              pluginId: 'local',
              name: 'Folio Chronicle',
              cover: null,
              timeSpent: 3600000,
            },
          ],
          topCategoriesByTimeSpent: [
            {
              id: 2,
              name: 'Reading',
              timeSpent: 3600000,
            },
          ],
        }}
      />,
      { wrapper: Fragment },
    );

    expect(screen.getByText('statsScreen.topNovelsByTimeSpent')).toBeTruthy();

    fireEvent.press(
      screen.getByRole('button', { name: 'statsScreen.showCategories' }),
    );
    expect(
      screen.getByText('statsScreen.topCategoriesByTimeSpent'),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'statsScreen.showNovels' }),
    ).toBeTruthy();
  });

  it('renders an empty state in PluginsTab when library has no novels', () => {
    render(
      <PluginsTab allNovels={[]} theme={mockTheme} onNovelPress={jest.fn()} />,
      { wrapper: Fragment },
    );

    expect(screen.getByText('statsScreen.noPlugins')).toBeTruthy();
  });
});
