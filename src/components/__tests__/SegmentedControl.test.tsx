import './mocks';
import { Fragment } from 'react';
import { fireEvent, render, screen } from '@test-utils';
import { useTheme } from '@hooks/persisted';
import {
  SegmentedControl,
  type SegmentedControlOption,
} from '../SegmentedControl';

const OPTIONS: SegmentedControlOption<'system' | 'light' | 'dark'>[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light', icon: 'white-balance-sunny' },
  { value: 'dark', label: 'Dark', icon: 'weather-night' },
];

function Harness({
  value = 'system',
  onChange = jest.fn(),
  showLabels = true,
}: {
  value?: 'system' | 'light' | 'dark';
  onChange?: (next: 'system' | 'light' | 'dark') => void;
  showLabels?: boolean;
}) {
  const theme = useTheme();
  return (
    <SegmentedControl
      options={OPTIONS}
      value={value}
      onChange={next => onChange(next)}
      theme={theme}
      showLabels={showLabels}
    />
  );
}

describe('SegmentedControl', () => {
  it('marks the active radio option and emits onChange on press', () => {
    const onChange = jest.fn();
    render(<Harness value="system" onChange={onChange} />, {
      wrapper: Fragment,
    });

    expect(
      screen.getByRole('radio', { name: 'System', checked: true }),
    ).toBeOnTheScreen();
    const darkRadio = screen.getByRole('radio', {
      name: 'Dark',
      checked: false,
    });

    fireEvent.press(darkRadio);
    expect(onChange).toHaveBeenCalledWith('dark');
  });

  it('keeps accessible labels when showLabels is false', () => {
    render(<Harness value="light" showLabels={false} />, { wrapper: Fragment });

    expect(screen.queryByText('Light')).toBeNull();
    expect(
      screen.getByRole('radio', { name: 'Light', checked: true }),
    ).toBeOnTheScreen();
  });
});
