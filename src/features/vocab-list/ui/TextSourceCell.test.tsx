// @vitest-environment jsdom
import type { ColumnDef } from '@tanstack/react-table';
import type { TVocab } from '@/types/vocab-list';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from '@/shared/ui/table';
import TextSourceCell from './TextSourceCell';

// Resolve keys against the real English strings, so the test reads the text a user sees.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translate = (namespace: string) => (key: string, values: Record<string, string | number> = {}) => {
    const path = `${namespace}.${key}`;
    const found = path.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
    const text = typeof found === 'string' ? found : path;
    return text.replace(/\{(\w+)\}/g, (_match, name: string) => String(values[name] ?? `{${name}}`));
  };
  return { useTranslations: translate };
});

const vocab: TVocab = {
  id: 'vocab-1',
  sourceLanguageCode: 'en',
  targetLanguageCode: 'vi',
  textSource: 'hello',
  textTargets: [],
};

describe('textSourceCell', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the Text Source with speak and Open buttons in the pill layout', () => {
    render(<TextSourceCell vocab={vocab} variant="pill" onSpeak={vi.fn()} onOpen={vi.fn()} />);

    expect(screen.getByText('hello')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Play pronunciation' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Open feed' })).toBeTruthy();
  });

  it('shows the Text Source with speak and Open buttons in the plain layout', () => {
    render(<TextSourceCell vocab={vocab} variant="plain" onSpeak={vi.fn()} onOpen={vi.fn()} />);

    expect(screen.getByText('hello').className).toContain('font-medium');
    expect(screen.getByRole('button', { name: 'Open feed' })).toBeTruthy();
  });

  it('calls onOpen with the vocab id and does not speak', () => {
    const onOpen = vi.fn();
    const onSpeak = vi.fn();
    render(<TextSourceCell vocab={vocab} variant="plain" onSpeak={onSpeak} onOpen={onOpen} />);

    fireEvent.click(screen.getByRole('button', { name: 'Open feed' }));

    expect(onOpen).toHaveBeenCalledWith('vocab-1');
    expect(onSpeak).not.toHaveBeenCalled();
  });

  it('calls onSpeak with the vocab and does not open the feed', () => {
    const onOpen = vi.fn();
    const onSpeak = vi.fn();
    render(<TextSourceCell vocab={vocab} variant="pill" onSpeak={onSpeak} onOpen={onOpen} />);

    fireEvent.click(screen.getByRole('button', { name: 'Play pronunciation' }));

    expect(onSpeak).toHaveBeenCalledWith(vocab);
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('hides Open until hover or keyboard focus, and shows it on touch screens', () => {
    render(<TextSourceCell vocab={vocab} variant="plain" onSpeak={vi.fn()} onOpen={vi.fn()} />);

    const openButton = screen.getByRole('button', { name: 'Open feed' });
    expect(openButton.className).toContain('opacity-0');
    expect(openButton.className).toContain('group-hover:opacity-100');
    expect(openButton.className).toContain('focus-visible:opacity-100');
    expect(openButton.className).toContain('pointer-coarse:opacity-100');
  });

  it('gives the Open icon the id of its word, so the feed panel can focus it when it closes', () => {
    render(<TextSourceCell vocab={vocab} variant="plain" onSpeak={vi.fn()} onOpen={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Open feed' }).id).toBe('open-feed-vocab-1');
  });
});

describe('textSourceCell inside the collapse table', () => {
  afterEach(() => {
    cleanup();
  });

  it('opens the feed without toggling the expanded row, but a row click still toggles it', () => {
    const onOpen = vi.fn();
    const onExpandedChange = vi.fn();
    const columns: ColumnDef<TVocab>[] = [{
      id: 'textSource',
      header: 'Text Source',
      cell: ({ row }) => (
        <TextSourceCell vocab={row.original} variant="pill" onSpeak={vi.fn()} onOpen={onOpen} />
      ),
    }];

    render(
      <DataTable
        columns={columns}
        data={[vocab]}
        showSearch={false}
        showPagination={false}
        expandedState={{}}
        onExpandedChange={onExpandedChange}
        renderExpandedRow={() => (
          <tr>
            <td>details</td>
          </tr>
        )}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open feed' }));
    expect(onOpen).toHaveBeenCalledWith('vocab-1');
    expect(onExpandedChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('hello'));
    expect(onExpandedChange).toHaveBeenCalledWith({ 'vocab-1': true });
  });
});
