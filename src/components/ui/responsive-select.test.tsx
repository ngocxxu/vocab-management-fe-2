// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PhoneLayerContext } from './phone-layer-context';
import { ResponsiveSelect } from './responsive-select';

const OPTIONS = [
  { value: 'recent', label: 'Recent' },
  { value: 'name', label: 'Name' },
];

function stubViewport(isBelowMd: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === 'not all and (min-width: 48rem)' ? isBelowMd : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

beforeEach(() => {
  vi.unstubAllGlobals();
});

afterEach(() => {
  cleanup();
});

describe('responsiveSelect below md', () => {
  it('opens a picker sheet with options and marks the selected one', () => {
    stubViewport(true);
    const onValueChange = vi.fn();
    render(<ResponsiveSelect value="recent" onValueChange={onValueChange} options={OPTIONS} title="Sort" />);

    fireEvent.click(screen.getByRole('button', { name: 'Recent' }));

    const selected = screen.getByRole('option', { name: 'Recent' });
    const other = screen.getByRole('option', { name: 'Name' });
    expect(selected.getAttribute('aria-selected')).toBe('true');
    expect(other.getAttribute('aria-selected')).toBe('false');

    fireEvent.click(other);
    expect(onValueChange).toHaveBeenCalledWith('name');
  });
});

describe('responsiveSelect at md and up', () => {
  it('renders the Radix select trigger, not the picker', () => {
    stubViewport(false);
    render(<ResponsiveSelect value="recent" onValueChange={() => {}} options={OPTIONS} />);

    expect(screen.getByRole('combobox')).toBeTruthy();
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});

describe('responsiveSelect below md inside a phone layer', () => {
  it('lists the options inline and opens no second dialog', () => {
    stubViewport(true);
    const onValueChange = vi.fn();
    render(
      <PhoneLayerContext value>
        <ResponsiveSelect value="recent" onValueChange={onValueChange} options={OPTIONS} title="Sort" />
      </PhoneLayerContext>,
    );

    expect(screen.queryByRole('listbox')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Recent' }));

    expect(screen.getByRole('listbox', { name: 'Sort' })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('option', { name: 'Recent' }).getAttribute('aria-selected')).toBe('true');

    fireEvent.click(screen.getByRole('option', { name: 'Name' }));
    expect(onValueChange).toHaveBeenCalledWith('name');
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});
