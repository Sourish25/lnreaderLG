import './mocks';
import { Fragment } from 'react';
import { fireEvent, render, screen } from '@test-utils';
import { useAppSettings } from '@hooks/persisted/useSettings';
import { ThemeColors } from '@theme/types';
import EmptyView from '../EmptyView/EmptyView';

const mockTheme = {
  isDark: false,
  surface: '#FFFFFF',
  onSurface: '#18181B',
  onSurfaceVariant: '#52525B',
  primary: '#2563EB',
  secondaryContainer: '#DBEAFE',
  onSecondaryContainer: '#1E3A8A',
  outline: '#71717A',
  outlineVariant: '#D4D4D8',
  rippleColor: 'rgba(37, 99, 235, 0.12)',
} as ThemeColors;

describe('EmptyView', () => {
  const mockUseAppSettings = useAppSettings as jest.Mock;
  let baseSettings: ReturnType<typeof mockUseAppSettings>;

  beforeEach(() => {
    jest.clearAllMocks();
    baseSettings = mockUseAppSettings();
  });

  afterEach(() => {
    mockUseAppSettings.mockReturnValue(baseSettings);
  });

  it('renders icon, description, and Skia halo when ePaper mode is off', () => {
    render(
      <EmptyView icon="📚" description="No items found" theme={mockTheme} />,
      { wrapper: Fragment },
    );

    expect(screen.getByText('📚')).toBeOnTheScreen();
    expect(screen.getByText('No items found')).toBeOnTheScreen();
    expect(screen.getByTestId('skia-canvas')).toBeOnTheScreen();
  });

  it('hides Skia halo in ePaper mode and triggers action callbacks', () => {
    mockUseAppSettings.mockReturnValue({
      ...baseSettings,
      ePaperOptimizations: true,
    });
    const onRetry = jest.fn();

    render(
      <EmptyView
        description="Nothing here"
        theme={mockTheme}
        actions={[{ iconName: 'refresh', title: 'Retry', onPress: onRetry }]}
      />,
      { wrapper: Fragment },
    );

    expect(screen.queryByTestId('skia-canvas')).toBeNull();
    fireEvent.press(screen.getByText('Retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('uses onSurfaceVariant for description text', () => {
    render(
      <EmptyView icon="📚" description="No items found" theme={mockTheme} />,
      { wrapper: Fragment },
    );

    const description = screen.getByText('No items found');
    expect(description.props.style).toContainEqual({
      color: mockTheme.onSurfaceVariant,
    });
  });
});
