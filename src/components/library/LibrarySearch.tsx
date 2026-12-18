'use client';

import { Filter, List, Magnifer } from '@solar-icons/react/ssr';
import React from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResponsivePopover } from '@/shared/ui/responsive-popover';
import { ResponsiveSelect } from '@/shared/ui/responsive-select';

import type { LibrarySearchProps, LibrarySortOption } from '@/types/language-folder';

export type { LibrarySortOption };

const SORT_VALUE_RECENT = 'updatedAt-desc';
const SORT_VALUE_NAME = 'name-asc';

const LibrarySearch: React.FC<LibrarySearchProps> = ({
  searchQuery,
  onSearchChange,
  sortBy,
  sortOrder,
  onSortChange,
  placeholder,
}) => {
  const t = useTranslations('library.search');
  const sortValue = sortBy === 'updatedAt' && sortOrder === 'desc'
    ? SORT_VALUE_RECENT
    : sortBy === 'name' && sortOrder === 'asc'
      ? SORT_VALUE_NAME
      : SORT_VALUE_RECENT;

  const handleSortValueChange = (value: string) => {
    if (value === SORT_VALUE_RECENT) {
      onSortChange('updatedAt', 'desc');
    } else if (value === SORT_VALUE_NAME) {
      onSortChange('name', 'asc');
    }
  };

  const sortLabel = sortValue === SORT_VALUE_RECENT ? t('recent') : t('nameAz');

  const sortOptions = [
    { value: SORT_VALUE_RECENT, label: t('recent') },
    { value: SORT_VALUE_NAME, label: t('nameAz') },
  ];

  return (
    <div className="flex h-12 w-full flex-row items-center rounded-lg bg-card max-md:h-auto max-md:gap-3 max-md:rounded-none max-md:bg-transparent">
      <div className="relative flex min-w-0 flex-1 items-center max-md:h-11 max-md:rounded-xl max-md:border max-md:border-border max-md:bg-card">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 max-md:pl-3.5">
          <Magnifer size={20} weight="BoldDuotone" className="text-muted-foreground max-md:size-4" />
        </div>
        <Input
          placeholder={placeholder ?? t('placeholder')}
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          className="h-full border-0 bg-transparent pr-3 pl-11 text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-0 max-md:pl-9 max-md:text-[14px]"
        />
      </div>
      <div className="w-px self-stretch bg-border max-md:hidden" />
      <div className="flex shrink-0 items-center gap-1 pr-3 pl-3 max-md:gap-2 max-md:p-0">
        <div className="max-md:hidden">
          <ResponsiveSelect
            value={sortValue}
            onValueChange={handleSortValueChange}
            title={t('sortBy')}
            triggerClassName="h-12 min-h-0 w-[180px] border-0 bg-transparent shadow-none focus-visible:ring-0 [&_svg]:text-muted-foreground max-md:h-11 max-md:w-auto max-md:rounded-xl max-md:border max-md:border-border max-md:bg-card max-md:px-3"
            valueContent={(
              <span className="flex items-center gap-2 text-muted-foreground">
                <List size={18} weight="BoldDuotone" className="shrink-0 text-muted-foreground" />
                <span className="max-md:sr-only">
                  {t('sortBy')}
                  {' '}
                  {sortLabel}
                </span>
              </span>
            )}
            options={sortOptions}
          />
        </div>
        <Button
          type="button"
          variant="ghost"
          aria-label={t('filter')}
          className="h-12 shrink-0 border-0 bg-transparent px-3 text-muted-foreground hover:bg-muted/50 hover:text-muted-foreground max-md:hidden"
        >
          <Filter size={18} weight="BoldDuotone" className="mr-2 shrink-0 text-muted-foreground" />
          <span>{t('filter')}</span>
        </Button>
        <div className="shrink-0 md:hidden">
          <ResponsivePopover
            title={t('filter')}
            align="end"
            contentClassName="w-72"
            trigger={(
              <Button
                type="button"
                variant="outline"
                aria-label={t('filter')}
                className="h-11 w-11 shrink-0 rounded-xl bg-card/80 px-0 backdrop-blur-sm"
              >
                <Filter size={16} weight="BoldDuotone" />
              </Button>
            )}
          >
            <ResponsiveSelect
              value={sortValue}
              onValueChange={handleSortValueChange}
              title={t('sortBy')}
              options={sortOptions}
            />
          </ResponsivePopover>
        </div>
      </div>
    </div>
  );
};

export default LibrarySearch;
