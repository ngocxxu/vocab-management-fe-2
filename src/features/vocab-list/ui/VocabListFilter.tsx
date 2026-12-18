'use client';

import { Filter } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React, { useMemo } from 'react';
import { MultiSelect } from '@/shared/ui/multi-select';
import { ResponsivePopover } from '@/shared/ui/responsive-popover';
import { Button } from '@/shared/ui/button';

type VocabListFilterProps = Readonly<{
  subjects: Array<{ id: string; name: string }>;
  isSubjectsLoading: boolean;
  selectedSubjectIds: string[];
  onSubjectFilterChange: (subjectIds: string[]) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
  /** Phone only: icon-only 44px trigger for the search row. Desktop keeps the labelled header button. */
  iconOnly?: boolean;
}>;

const VocabListFilter: React.FC<VocabListFilterProps> = ({
  subjects,
  isSubjectsLoading,
  selectedSubjectIds,
  onSubjectFilterChange,
  onClearFilters,
  hasActiveFilters,
  iconOnly = false,
}) => {
  const t = useTranslations('vocabList.header');
  const subjectFilterOptions = useMemo(() => {
    const byId = new Map(subjects.map(s => [s.id, s]));
    const options = subjects.map(subject => ({ value: subject.id, label: subject.name }));

    for (const id of [...new Set(selectedSubjectIds)]) {
      if (!byId.has(id)) {
        options.push({ value: id, label: t('unknownSubject') });
      }
    }
    return options;
  }, [subjects, selectedSubjectIds, t]);

  return (
    <ResponsivePopover
      title={t('filter')}
      align="end"
      contentClassName="w-[calc(100vw-2rem)] sm:w-80"
      trigger={(
        <Button
          variant="outline"
          aria-label={t('filter')}
          className={iconOnly
            ? 'h-11 w-11 shrink-0 bg-card/80 px-0 backdrop-blur-sm'
            : 'h-10 bg-card/80 backdrop-blur-sm max-md:h-11 max-md:w-11 max-md:px-0'}
        >
          <Filter size={16} weight="BoldDuotone" className={iconOnly ? '' : 'mr-2 max-md:mr-0'} />
          {!iconOnly && <span className="hidden sm:inline">{t('filter')}</span>}
        </Button>
      )}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <h4 className="font-medium text-foreground">{t('filterBySubjects')}</h4>
          <div className="space-y-2">
            {isSubjectsLoading
              ? <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
              : (
                  <MultiSelect
                    id="subject-filter"
                    options={subjectFilterOptions}
                    defaultValue={selectedSubjectIds}
                    onValueChange={onSubjectFilterChange}
                    placeholder={t('chooseSubjects')}
                    maxCount={5}
                    className="w-full"
                  />
                )}
          </div>
        </div>
        <div className="flex justify-end space-x-2">
          <Button variant="outline" size="sm" onClick={onClearFilters} disabled={!hasActiveFilters}>
            {t('clearFilters')}
          </Button>
        </div>
      </div>
    </ResponsivePopover>
  );
};

export default VocabListFilter;
