'use client';

import type { VocabTrainerHeaderProps } from '@/types/vocab-trainer';
import { Filter } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React from 'react';
import { Button } from '@/components/ui/button';
import { MultiSelect } from '@/components/ui/multi-select';
import { ResponsivePopover } from '@/shared/ui/responsive-popover';

export type VocabTrainerFilterProps = Pick<
  VocabTrainerHeaderProps,
  | 'statusOptions'
  | 'selectedStatuses'
  | 'onStatusFilterChange'
  | 'questionTypeOptions'
  | 'selectedQuestionTypes'
  | 'onQuestionTypeFilterChange'
  | 'onClearFilters'
  | 'hasActiveFilters'
> & {
  /** Phone only: icon-only 44px trigger for the search row. Desktop keeps the labelled header button. */
  iconOnly?: boolean;
};

const VocabTrainerFilter: React.FC<VocabTrainerFilterProps> = ({
  statusOptions,
  selectedStatuses,
  onStatusFilterChange,
  questionTypeOptions,
  selectedQuestionTypes,
  onQuestionTypeFilterChange,
  onClearFilters,
  hasActiveFilters,
  iconOnly = false,
}) => {
  const t = useTranslations('trainer');

  return (
    <ResponsivePopover
      title={t('filterTitle')}
      align="end"
      contentClassName="w-80"
      trigger={(
        <Button
          variant="outline"
          aria-label={iconOnly ? t('filter') : undefined}
          className={iconOnly
            ? 'h-11 w-11 shrink-0 bg-card/80 px-0 backdrop-blur-sm'
            : 'bg-card/80 backdrop-blur-sm max-md:h-11 max-md:w-11 max-md:px-0'}
        >
          <Filter size={16} weight="BoldDuotone" className={iconOnly ? '' : 'mr-2 max-md:mr-0'} />
          <span className={iconOnly ? 'sr-only' : 'max-md:sr-only'}>{t('filter')}</span>
        </Button>
      )}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <h4 className="font-medium text-foreground max-md:hidden">{t('filterTitle')}</h4>
          <div className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="status-filter"
                className="text-sm font-medium text-foreground"
              >
                {t('filterStatus')}
              </label>
              <MultiSelect
                id="status-filter"
                options={statusOptions}
                defaultValue={selectedStatuses}
                onValueChange={onStatusFilterChange}
                placeholder={t('statusPlaceholder')}
                maxCount={3}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <label
                htmlFor="question-type-filter"
                className="text-sm font-medium text-foreground"
              >
                {t('filterQuestionType')}
              </label>
              <MultiSelect
                id="question-type-filter"
                options={questionTypeOptions}
                defaultValue={selectedQuestionTypes}
                onValueChange={onQuestionTypeFilterChange}
                placeholder={t('questionTypePlaceholder')}
                maxCount={3}
                className="w-full"
              />
            </div>
          </div>
        </div>
        <div className="flex justify-end space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            disabled={!hasActiveFilters}
          >
            {t('clearFilters')}
          </Button>
        </div>
      </div>
    </ResponsivePopover>
  );
};

export default VocabTrainerFilter;
