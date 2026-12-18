// @vitest-environment jsdom
import type { ColumnDef, Row } from '@tanstack/react-table';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from './table';

// Echo the key back, so tests assert on keys rather than English copy. vi.hoisted keeps it above the hoisted vi.mock.
const { translator } = vi.hoisted(() => ({
  translator: () => (key: string) => key,
}));

vi.mock('next-intl', () => ({
  useTranslations: translator,
}));

type TRow = { id: string; name: string };

const columns: ColumnDef<TRow>[] = [{ accessorKey: 'name', header: 'Name' }];
const data: TRow[] = [
  { id: '1', name: 'Alpha' },
  { id: '2', name: 'Beta' },
];

// The table wrapper is two levels above <table>: <table> -> inline-block div -> wrapper div.
function getTableWrapper(container: HTMLElement): HTMLElement {
  const table = container.querySelector('table');
  if (!table?.parentElement?.parentElement) {
    throw new Error('Table wrapper not found');
  }
  return table.parentElement.parentElement;
}

describe('renderCard prop on DataTable', () => {
  afterEach(() => {
    cleanup();
  });

  it('keeps the original wrapper classes and renders no card list without renderCard', () => {
    // Arrange
    const { container } = render(
      <DataTable columns={columns} data={data} showSearch={false} showPagination={false} />,
    );

    // Act
    const wrapper = getTableWrapper(container);

    // Assert
    expect(wrapper.className).toBe('-mx-4 overflow-x-auto sm:mx-0');
    expect(container.querySelector('.md\\:hidden')).toBeNull();
  });

  it('hides the table below md and renders one card per row when renderCard is given', () => {
    // Arrange
    const renderCard = vi.fn((row: Row<TRow>) => <article>{`card ${row.original.name}`}</article>);
    const { container } = render(
      <DataTable columns={columns} data={data} showSearch={false} showPagination={false} renderCard={renderCard} />,
    );

    // Act
    const wrapper = getTableWrapper(container);

    // Assert
    expect(wrapper.className).toBe('-mx-4 hidden overflow-x-auto sm:mx-0 md:block');
    expect(screen.getByText('card Alpha')).toBeTruthy();
    expect(screen.getByText('card Beta')).toBeTruthy();
    expect(renderCard).toHaveBeenCalledTimes(2);
    expect(container.querySelector('.md\\:hidden')).not.toBeNull();
  });

  it('shows the no-results message in the card list when there are no rows', () => {
    // Arrange
    const renderCard = vi.fn(() => <article>card</article>);
    const { container } = render(
      <DataTable columns={columns} data={[]} showSearch={false} showPagination={false} renderCard={renderCard} />,
    );

    // Act
    const cardList = container.querySelector('.md\\:hidden');

    // Assert
    expect(renderCard).not.toHaveBeenCalled();
    expect(cardList?.textContent).toContain('noResults');
  });
});
