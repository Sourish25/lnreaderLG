import { Fragment } from 'react';
import { fireEvent, render, screen, waitFor } from '@test-utils';
import { bookmarkChapter } from '@database/queries/ChapterQueries';
import { EMPTY_READER_SEARCH_RESULT } from '@screens/reader/types';
import { ThemeColors } from '@theme/types';
import ReaderAppbar from '../ReaderAppbar';
import ReaderFooter from '../ReaderFooter';

const mockChapterContext = {
  chapter: { id: 12, name: 'Chapter 12: Arrival' },
  novel: { id: 4, name: 'Folio Chronicles', isLocal: true },
  nextChapter: { id: 13, name: 'Chapter 13' },
  prevChapter: { id: 11, name: 'Chapter 11' },
  refetch: jest.fn(),
  navigateChapter: jest.fn(),
  searchChapterText: jest.fn(),
  clearChapterSearch: jest.fn(),
  navigateChapterSearch: jest.fn(),
};

const mockTheme = {
  isDark: false,
  surface: '#FFFFFF',
  onSurface: '#18181B',
  onSurfaceVariant: '#52525B',
  onSurfaceDisabled: 'rgba(24, 24, 27, 0.38)',
  primary: '#2563EB',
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

jest.mock('@database/queries/ChapterQueries', () => ({
  bookmarkChapter: jest.fn(() => Promise.resolve()),
}));

jest.mock('@screens/novel/NovelContext', () => ({
  useNovelLayout: () => ({
    statusBarHeight: 24,
    navigationBarHeight: 16,
  }),
}));

jest.mock('../../ChapterContext', () => ({
  useChapterContext: () => mockChapterContext,
}));

describe('Reader HUD', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockChapterContext.prevChapter = { id: 11, name: 'Chapter 11' };
    mockChapterContext.nextChapter = { id: 13, name: 'Chapter 13' };
  });

  it('renders ReaderAppbar actions, toggles search, and bookmarks chapters', async () => {
    const goBack = jest.fn();
    const setBookmarked = jest.fn();
    const setSearchVisible = jest.fn();

    render(
      <ReaderAppbar
        theme={mockTheme}
        goBack={goBack}
        bookmarked={false}
        setBookmarked={setBookmarked}
        searchVisible={true}
        setSearchVisible={setSearchVisible}
        searchText="lantern"
        setSearchText={jest.fn()}
        searchResult={{
          ...EMPTY_READER_SEARCH_RESULT,
          query: 'lantern',
          current: 2,
          total: 7,
          renderedTotal: 7,
        }}
        resetSearchResult={jest.fn()}
        resetSearch={jest.fn()}
        openInWebView={jest.fn()}
        openInBrowser={jest.fn()}
        shareChapter={jest.fn()}
      />,
      { wrapper: Fragment },
    );

    expect(screen.getByText('Folio Chronicles')).toBeOnTheScreen();
    expect(screen.getByText('Chapter 12: Arrival')).toBeOnTheScreen();
    expect(screen.getByText('2/7')).toBeOnTheScreen();

    fireEvent.press(screen.getByLabelText('common.back'));
    expect(goBack).toHaveBeenCalledTimes(1);

    fireEvent.press(screen.getByLabelText('readerScreen.bookmarkChapterLabel'));
    await waitFor(() => {
      expect(bookmarkChapter).toHaveBeenCalledWith(12);
      expect(setBookmarked).toHaveBeenCalledWith(true);
    });
  });

  it('handles ReaderFooter navigation and sheet/drawer controls', () => {
    const openReaderSheet = jest.fn();
    const scrollToStart = jest.fn();
    const openDrawer = jest.fn();

    render(
      <ReaderFooter
        openReaderSheet={openReaderSheet}
        scrollToStart={scrollToStart}
        openDrawer={openDrawer}
      />,
      { wrapper: Fragment },
    );

    fireEvent.press(screen.getByLabelText('readerScreen.previousChapterLabel'));
    expect(mockChapterContext.navigateChapter).toHaveBeenCalledWith('PREV');

    fireEvent.press(screen.getByLabelText('readerScreen.drawer.scrollToTop'));
    expect(scrollToStart).toHaveBeenCalledTimes(1);

    fireEvent.press(screen.getByLabelText('common.chapters'));
    expect(openDrawer).toHaveBeenCalledTimes(1);

    fireEvent.press(screen.getByLabelText('common.settings'));
    expect(openReaderSheet).toHaveBeenCalledTimes(1);

    fireEvent.press(screen.getByLabelText('readerScreen.nextChapterLabel'));
    expect(mockChapterContext.navigateChapter).toHaveBeenCalledWith('NEXT');
  });

  it('disables previous and next chapter controls when at chapter bounds', () => {
    mockChapterContext.prevChapter = undefined as unknown as {
      id: number;
      name: string;
    };
    mockChapterContext.nextChapter = undefined as unknown as {
      id: number;
      name: string;
    };

    render(
      <ReaderFooter
        openReaderSheet={jest.fn()}
        scrollToStart={jest.fn()}
        openDrawer={jest.fn()}
      />,
      { wrapper: Fragment },
    );

    const prevButton = screen.getByLabelText(
      'readerScreen.previousChapterLabel',
    );
    const nextButton = screen.getByLabelText('readerScreen.nextChapterLabel');

    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeDisabled();

    fireEvent.press(prevButton);
    fireEvent.press(nextButton);
    expect(mockChapterContext.navigateChapter).not.toHaveBeenCalled();
  });
});
