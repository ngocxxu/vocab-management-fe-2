'use client';

import type { Row } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import { SelectToggle } from '@/components/shared/SelectToggle';

type TRowCardSelectProps<TData> = Readonly<{
  row: Row<TData>;
}>;

/**
 * Phone card select toggle for one row. Uses the table row selection, so a page does not need a `select` column.
 * The negative margin keeps the card text aligned with the other cards.
 */
export function RowCardSelect<TData>({ row }: TRowCardSelectProps<TData>) {
  const t = useTranslations('dataTable');

  return (
    <SelectToggle
      checked={row.getIsSelected()}
      onCheckedChange={checked => row.toggleSelected(checked)}
      label={t('selectRow')}
    />
  );
}
