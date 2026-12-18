import type { Row } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { flexRender } from '@tanstack/react-table';

export type TRowCardField = {
  id: string;
  label: string;
  value: ReactNode;
};

/** Renders the cell of one column for a row, using the same cell definition the desktop row uses. */
export function getRowCardCell<TData>(row: Row<TData>, columnId: string): ReactNode {
  const cell = row.getVisibleCells().find(item => item.column.id === columnId);
  if (!cell) {
    return null;
  }

  return flexRender(cell.column.columnDef.cell, cell.getContext());
}

/** Label/value lines for a card body. Labels come from the column headers, values from the column cells. */
export function getRowCardFields<TData>(row: Row<TData>, columnIds: string[]): TRowCardField[] {
  return columnIds.flatMap((columnId) => {
    const cell = row.getVisibleCells().find(item => item.column.id === columnId);
    if (!cell) {
      return [];
    }

    const { header } = cell.column.columnDef;
    return [{
      id: columnId,
      label: typeof header === 'string' ? header : '',
      value: flexRender(cell.column.columnDef.cell, cell.getContext()),
    }];
  });
}
