import {
  createContext,
  type PropsWithChildren,
  useContext,
  useMemo,
} from 'react';
import { useWindowDimensions } from 'react-native';

import { useDeviceOrientation } from '@hooks';
import { useLibrarySettings } from '@hooks/persisted';
import { DisplayModes } from '@screens/library/constants/constants';

export interface NovelCoverLayout {
  coverHeight: number;
  coverWidth?: number;
  displayMode: DisplayModes;
  numColumns: number;
  showDownloadBadges: boolean;
  showUnreadBadges: boolean;
}

const NovelCoverLayoutContext = createContext<NovelCoverLayout | null>(null);

export const useNovelCoverLayoutValue = (
  globalSearch = false,
): NovelCoverLayout => {
  const {
    displayMode = DisplayModes.Comfortable,
    novelsPerRow = 3,
    showDownloadBadges = true,
    showUnreadBadges = true,
  } = useLibrarySettings();
  const { width } = useWindowDimensions();
  const orientation = useDeviceOrientation();

  return useMemo(() => {
    const isTablet = width >= 600;
    const globalSearchColumns = isTablet
      ? Math.max(3, Math.floor(width / 145))
      : 3;
    const numColumns = globalSearch
      ? globalSearchColumns
      : displayMode === DisplayModes.List
        ? 1
        : orientation === 'landscape'
          ? Math.max(6, Math.floor(width / 150))
          : isTablet
            ? Math.max(novelsPerRow, Math.floor(width / 150))
            : novelsPerRow;
    const rawGlobalCoverWidth = width / numColumns - 16;
    const coverWidth = globalSearch
      ? isTablet
        ? Math.min(rawGlobalCoverWidth, 156)
        : rawGlobalCoverWidth
      : undefined;
    const coverHeight = (coverWidth ?? width / numColumns) * (4 / 3);

    return {
      coverHeight,
      coverWidth,
      displayMode,
      numColumns,
      showDownloadBadges,
      showUnreadBadges,
    };
  }, [
    displayMode,
    globalSearch,
    novelsPerRow,
    orientation,
    showDownloadBadges,
    showUnreadBadges,
    width,
  ]);
};

export const NovelCoverLayoutProvider = ({
  children,
  value,
}: PropsWithChildren<{ value: NovelCoverLayout }>) => (
  <NovelCoverLayoutContext.Provider value={value}>
    {children}
  </NovelCoverLayoutContext.Provider>
);

export const useNovelCoverLayout = () => {
  const layout = useContext(NovelCoverLayoutContext);

  if (!layout) {
    throw new Error(
      'NovelCover must be rendered inside NovelCoverLayoutProvider',
    );
  }

  return layout;
};
