import { fireEvent, render, screen } from '@test-utils';
import { SharedValue } from 'react-native-reanimated';
import type { NovelInfo } from '@database/types';
import { Banner } from '@screens/library/components/Banner';
import type { ThemeColors } from '@theme/types';
import NovelAppbar from '../NovelAppbar';
import NovelSummary from '../NovelSummary/NovelSummary';
import PagePaginationControl from '../PagePaginationControl';

const mockTheme = {
  isDark: false,
  background: '#FFFFFF',
  onBackground: '#18181B',
  surface: '#FFFFFF',
  surface2: '#F4F4F5',
  onSurface: '#18181B',
  onSurfaceVariant: '#52525B',
  onSurfaceDisabled: 'rgba(24, 24, 27, 0.38)',
  primary: '#2563EB',
  onPrimary: '#FFFFFF',
  secondaryContainer: '#DBEAFE',
  onSecondaryContainer: '#1E3A8A',
  outlineVariant: '#D4D4D8',
  rippleColor: 'rgba(37, 99, 235, 0.12)',
} as ThemeColors;

jest.mock('@hooks/persisted', () => ({
  useTheme: () => mockTheme,
}));

jest.mock('@hooks/persisted/useSettings', () => ({
  useAppSettings: () => ({
    reduceAppAnimations: false,
    ePaperOptimizations: false,
  }),
}));

jest.mock('@i18n/translations', () => ({
  getString: (key: string) => key,
}));

jest.mock('@screens/novel/NovelContext', () => ({
  NovelContextProvider: ({ children }: { children: React.ReactNode }) =>
    children,
}));

jest.mock('../ExportNovelAsEpubButton', () => {
  return ({ renderIcon }: { renderIcon: (onPress: () => void) => unknown }) =>
    renderIcon(jest.fn());
});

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

describe('NovelSummary', () => {
  it('toggles expanded state when pressed', () => {
    render(
      <NovelSummary
        summary="A quiet scholar enters a forgotten archive."
        isExpanded={false}
        theme={mockTheme}
      />,
    );

    const text = screen.getByText(
      'A quiet scholar enters a forgotten archive.',
    );
    expect(text.props.numberOfLines).toBe(3);

    fireEvent.press(text);
    expect(
      screen.getByText('A quiet scholar enters a forgotten archive.').props
        .numberOfLines,
    ).toBe(Number.MAX_SAFE_INTEGER);
  });

  it('shows empty-summary fallback when summary is blank', () => {
    render(<NovelSummary summary="" isExpanded={false} theme={mockTheme} />);
    expect(screen.getByText('novelScreen.noSummary')).toBeTruthy();
  });
});

describe('PagePaginationControl', () => {
  it('navigates between pages and opens drawer on ellipsis press', () => {
    const onPageChange = jest.fn();
    const onOpenDrawer = jest.fn();

    render(
      <PagePaginationControl
        pages={['1-10', '11-20', '21-30', '31-40', '41-50']}
        currentPageIndex={0}
        onPageChange={onPageChange}
        onOpenDrawer={onOpenDrawer}
        theme={mockTheme}
      />,
    );

    fireEvent.press(screen.getByText('41-50'));
    expect(onPageChange).toHaveBeenCalledWith(4);

    fireEvent.press(screen.getByText('...'));
    expect(onOpenDrawer).toHaveBeenCalledTimes(1);
  });
});

describe('NovelAppbar and Banner', () => {
  const novel: NovelInfo = {
    id: 1,
    path: '/novels/folio',
    pluginId: 'test',
    name: 'Folio Archive',
    inLibrary: true,
  };

  it('triggers goBack and hides action buttons when hideActions is true', () => {
    const goBack = jest.fn();
    const showJumpToChapterModal = jest.fn();

    const { rerender } = render(
      <NovelAppbar
        novel={novel}
        theme={mockTheme}
        isLocal={false}
        downloadChapters={jest.fn()}
        deleteChapters={jest.fn()}
        showEditInfoModal={jest.fn()}
        downloadCustomChapterModal={jest.fn()}
        setCustomNovelCover={jest.fn().mockResolvedValue(undefined)}
        goBack={goBack}
        shareNovel={jest.fn()}
        refreshNovel={jest.fn()}
        editCategories={jest.fn()}
        showJumpToChapterModal={showJumpToChapterModal}
        headerOpacity={{ value: 0 } as SharedValue<number>}
        hideActions={false}
      />,
    );

    fireEvent.press(screen.getAllByRole('button')[0]);
    expect(goBack).toHaveBeenCalledTimes(1);

    const buttonsWithActions = screen.getAllByRole('button').length;
    rerender(
      <NovelAppbar
        novel={novel}
        theme={mockTheme}
        isLocal={false}
        downloadChapters={jest.fn()}
        deleteChapters={jest.fn()}
        showEditInfoModal={jest.fn()}
        downloadCustomChapterModal={jest.fn()}
        setCustomNovelCover={jest.fn().mockResolvedValue(undefined)}
        goBack={goBack}
        shareNovel={jest.fn()}
        refreshNovel={jest.fn()}
        editCategories={jest.fn()}
        showJumpToChapterModal={showJumpToChapterModal}
        headerOpacity={{ value: 0 } as SharedValue<number>}
        hideActions={true}
      />,
    );

    expect(screen.getAllByRole('button').length).toBeLessThan(
      buttonsWithActions,
    );
  });

  it('renders Banner label text', () => {
    render(
      <Banner
        icon="incognito"
        label="moreScreen.incognitoMode"
        theme={mockTheme}
      />,
    );
    expect(screen.getByText('moreScreen.incognitoMode')).toBeTruthy();
  });
});
