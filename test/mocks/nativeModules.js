// require('react-native-gesture-handler/jestSetup');
// require('react-native-reanimated').setUpTests();

jest.mock('react-native-device-info', () => ({
  __esModule: true,
  default: {
    getApiLevel: jest.fn().mockResolvedValue(35),
    getBrand: jest.fn(() => 'mock-brand'),
    getBuildId: jest.fn().mockResolvedValue('mock-build-id'),
    getBuildNumber: jest.fn(() => '1'),
    getBundleId: jest.fn(() => 'com.lnreader'),
    getDeviceId: jest.fn(() => 'mock-device'),
    getManufacturer: jest.fn().mockResolvedValue('mock-manufacturer'),
    getModel: jest.fn(() => 'mock-model'),
    getSystemName: jest.fn(() => 'Android'),
    getSystemVersion: jest.fn(() => '15'),
    supportedAbis: jest.fn().mockResolvedValue([]),
  },
  getBatteryLevel: jest.fn().mockResolvedValue(1),
  getBatteryLevelSync: jest.fn(() => 1),
  getUserAgentSync: jest.fn(() => 'LNReader test'),
  useBatteryLevel: jest.fn(() => 1),
}));

jest.mock('@modules/native-file', () => ({
  __esModule: true,
  default: {
    DocumentDirectoryPath: '/mock/documents',
    ExternalDirectoryPath: '/mock/external',
    ExternalCachesDirectoryPath: '/mock/caches',
    writeFile: jest.fn(),
    readFile: jest.fn(() => ''),
    fileSize: jest.fn(() => Promise.resolve(0)),
    copyFile: jest.fn(),
    copyFileToDirectory: jest.fn(() =>
      Promise.resolve({ uri: '/mock/export.epub', size: 1 }),
    ),
    pickDirectory: jest.fn(() =>
      Promise.resolve({ uri: '/mock/export', name: 'export' }),
    ),
    moveFile: jest.fn(),
    exists: jest.fn(() => true),
    mkdir: jest.fn(),
    unlink: jest.fn(),
    readDir: jest.fn(() => []),
    downloadFile: jest.fn().mockResolvedValue(),
  },
}));

const mockEpubNovel = {
  name: 'Mock Novel',
  cover: null,
  summary: null,
  author: null,
  artist: null,
  chapters: [],
  cssPaths: [],
  imagePaths: [],
};

global.mockEpubNovel = mockEpubNovel;

jest.mock('@modules/native-volume-button-listener', () => ({
  __esModule: true,
  default: {
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    removeListeners: jest.fn(),
    setActive: jest.fn(),
  },
}));

jest.mock('@modules/native-share-receiver', () => ({
  __esModule: true,
  default: {
    getInitialSharedText: jest.fn(async () => null),
    takeOpenedEpubs: jest.fn(async () => []),
    stageOpenedEpub: jest.fn(),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    removeListeners: jest.fn(),
  },
}));

jest.mock('@modules/native-widgets', () => ({
  __esModule: true,
  default: {
    hasWidgets: jest.fn().mockResolvedValue(false),
    setSnapshot: jest.fn().mockResolvedValue(),
    setLibraryUpdateState: jest.fn().mockResolvedValue(),
  },
}));

jest.mock('@modules/native-zip-archive', () => ({
  __esModule: true,
  default: {
    zip: jest.fn().mockResolvedValue(),
    unzip: jest.fn().mockResolvedValue(),
    readEntry: jest.fn().mockResolvedValue(null),
    openArchive: jest.fn().mockResolvedValue(1),
    closeArchive: jest.fn().mockResolvedValue(),
    archiveEntryExists: jest.fn().mockResolvedValue(false),
    archiveEntrySize: jest.fn().mockResolvedValue(0),
    readArchiveDir: jest.fn().mockResolvedValue([]),
    readArchiveFile: jest.fn().mockResolvedValue(''),
    extractArchiveFile: jest.fn().mockResolvedValue(),
    remoteUnzip: jest.fn().mockResolvedValue(),
    remoteZip: jest.fn().mockResolvedValue(''),
  },
}));

jest.mock('@lodev09/react-native-true-sheet', () =>
  jest.requireActual('@lodev09/react-native-true-sheet/mock'),
);

jest.mock('@expo/ui/jetpack-compose', () => {
  const React = require('react');
  const { Text, View } = require('react-native');
  const passthrough = ({ children }) =>
    React.createElement(React.Fragment, null, children);
  const ListItem = ({ children }) => React.createElement(View, null, children);
  ListItem.HeadlineContent = passthrough;
  ListItem.OverlineContent = passthrough;
  ListItem.SupportingContent = passthrough;
  ListItem.LeadingContent = passthrough;
  ListItem.TrailingContent = passthrough;
  return {
    Host: ({ children }) => React.createElement(View, null, children),
    ListItem,
    RNHostView: passthrough,
    Text: ({ children }) => React.createElement(Text, null, children),
    TriStateCheckbox: ({ state }) =>
      React.createElement(View, { testID: `checkbox-${state}` }),
    Slider: props =>
      React.createElement(View, { testID: 'native-slider', ...props }),
    Switch: ({ value }) =>
      React.createElement(View, { testID: `switch-${value ? 'on' : 'off'}` }),
    RadioButton: ({ selected }) =>
      React.createElement(View, {
        testID: `radio-${selected ? 'selected' : 'unselected'}`,
      }),
  };
});

jest.mock('react-native-webgpu', () =>
  require('react-native-webgpu/lib/module/mock'),
);

jest.mock('react-native-skia', () => {
  const React = require('react');
  const { View } = require('react-native');

  const createContainer =
    name =>
    ({ children, ...props }) =>
      React.createElement(View, { testID: name, ...props }, children);

  const mockGpu = {
    isAvailable: true,
    backend: 'Vulkan',
    vendor: 'mock',
    architecture: 'mock',
    device: 'mock',
    description: 'mock',
    featureLevel: 'core',
    error: null,
    lost: new Promise(() => {}),
  };

  const mockSkia = {
    gpu: mockGpu,
    getNativeDevice: jest.fn(() => 0n),
    Color: jest.fn(value => value),
    Point: jest.fn((x, y) => ({ x, y })),
    XYWHRect: jest.fn((x, y, width, height) => ({ x, y, width, height })),
    RRectXY: jest.fn((rect, rx, ry) => ({ rect, rx, ry })),
    Paint: jest.fn(() => ({
      setColor: jest.fn(),
      setAlphaf: jest.fn(),
      setAntiAlias: jest.fn(),
    })),
    Path: {
      Make: jest.fn(() => ({
        moveTo: jest.fn(),
        lineTo: jest.fn(),
        quadTo: jest.fn(),
        cubicTo: jest.fn(),
        close: jest.fn(),
        addRRect: jest.fn(),
        addCircle: jest.fn(),
      })),
    },
    RuntimeEffect: {
      Make: jest.fn(() => ({})),
    },
    RuntimeShaderBuilder: jest.fn(() => ({
      setUniform: jest.fn(),
    })),
    Image: {
      MakeFromGPUTexture: jest.fn(() => null),
      MakeGPUTextureFromImage: jest.fn(() => 0n),
    },
    Surface: {
      MakeOffscreen: jest.fn(() => null),
    },
    ParagraphBuilder: {
      Make: jest.fn(() => ({
        pushStyle: jest.fn(),
        addText: jest.fn(),
        pop: jest.fn(),
        build: jest.fn(() => ({
          layout: jest.fn(),
          getHeight: jest.fn(() => 0),
          getLongestLine: jest.fn(() => 0),
        })),
      })),
    },
  };

  const skiaExports = {
    __esModule: true,
    Skia: mockSkia,
    vec: (x = 0, y = 0) => ({ x, y }),
    rect: (x = 0, y = 0, width = 0, height = 0) => ({ x, y, width, height }),
    rrect: (rectVal, rx = 0, ry = 0) => ({ rect: rectVal, rx, ry }),
    mix: (t, a, b) => a + (b - a) * t,
    Canvas: createContainer('skia-canvas'),
    SkiaGraphiteView: createContainer('skia-graphite-view'),
    getPreferredHighBitDepthCanvasFormat: () => 'rgba16float',
    useGpu: () => mockGpu,
    useClock: () => ({ value: 0 }),
    useCanvasRef: () => ({ current: null }),
    useCanvasSize: () => ({
      size: { width: 0, height: 0 },
      onLayout: jest.fn(),
    }),
    useFont: () => null,
    useFonts: () => null,
    useTypeface: () => null,
    useImage: () => null,
    useSVG: () => null,
    useData: () => null,
    drawAsPicture: jest.fn(),
    drawAsImage: jest.fn(),
    drawAsImageFromPicture: jest.fn(),
    makeImageFromView: jest.fn().mockResolvedValue(null),
  };

  return new Proxy(skiaExports, {
    get(target, prop) {
      if (prop in target) {
        return target[prop];
      }
      if (typeof prop === 'string' && /^[A-Z]/.test(prop)) {
        return createContainer(`skia-${prop.toLowerCase()}`);
      }
      return undefined;
    },
  });
});
