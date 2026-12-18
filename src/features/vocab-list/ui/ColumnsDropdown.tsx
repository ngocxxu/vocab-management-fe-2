'use client';

import type { VisibilityState } from '@tanstack/react-table';
import { CheckCircle, SidebarMinimalistic } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { TOGGLEABLE_COLUMNS } from '@/constants/vocab-list';
import { useIsBelowMd } from '@/hooks/useIsBelowMd';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { Button } from '@/shared/ui/button';
import { ResponsivePopover } from '@/shared/ui/responsive-popover';

type TColumnsDropdownProps = {
  columnVisibility: VisibilityState;
  onColumnVisibilityChange: (vis: VisibilityState) => void;
};

export function ColumnsDropdown({ columnVisibility, onColumnVisibilityChange }: TColumnsDropdownProps) {
  const t = useTranslations('vocabList');
  const isBelowMd = useIsBelowMd();
  const isVisible = (id: string) => columnVisibility[id] !== false;

  const toggle = (id: string) => {
    onColumnVisibilityChange({ ...columnVisibility, [id]: !isVisible(id) });
  };

  const selectAll = () => {
    const all: VisibilityState = {};
    for (const col of TOGGLEABLE_COLUMNS) {
      all[col.id] = true;
    }
    onColumnVisibilityChange(all);
  };

  const trigger = (
    <Button variant="outline" className="h-10 bg-card/80 backdrop-blur-sm">
      <SidebarMinimalistic size={16} weight="BoldDuotone" className="mr-2" />
      <span className="hidden sm:inline">{t('columnsMenu.button')}</span>
    </Button>
  );

  // Phone: the list has 7 items, so it opens as a bottom sheet with 44px rows.
  if (isBelowMd) {
    return (
      <ResponsivePopover trigger={trigger} title={t('columnsMenu.button')}>
        <div role="group" aria-label={t('columnsMenu.button')} className="flex flex-col gap-1">
          {TOGGLEABLE_COLUMNS.map(col => (
            <button
              key={col.id}
              type="button"
              role="checkbox"
              aria-checked={isVisible(col.id)}
              onClick={() => toggle(col.id)}
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-md px-3 text-left text-sm hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
            >
              <span>{t(col.labelKey)}</span>
              {isVisible(col.id) && <CheckCircle size={18} weight="BoldDuotone" className="shrink-0 text-primary" aria-hidden="true" />}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={selectAll}
          className="flex min-h-11 w-full items-center rounded-md px-3 text-left text-sm font-medium text-primary hover:bg-accent"
        >
          {t('columnsMenu.selectAll')}
        </button>
      </ResponsivePopover>
    );
  }

  // Desktop: unchanged dropdown.
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {trigger}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {TOGGLEABLE_COLUMNS.map(col => (
          <DropdownMenuCheckboxItem
            key={col.id}
            checked={isVisible(col.id)}
            onCheckedChange={() => toggle(col.id)}
            onSelect={e => e.preventDefault()}
          >
            {t(col.labelKey)}
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
        <button
          type="button"
          onClick={selectAll}
          className="w-full px-2 py-1.5 text-left text-sm font-medium text-primary hover:bg-accent"
        >
          {t('columnsMenu.selectAll')}
        </button>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
