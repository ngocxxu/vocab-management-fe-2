'use client';

import type { VocabTrainerHeaderProps } from '@/types/vocab-trainer';
import { AddCircle } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React from 'react';
import { Button } from '@/components/ui/button';
import VocabTrainerFilter from './VocabTrainerFilter';

const VocabTrainerHeader: React.FC<VocabTrainerHeaderProps> = ({
  totalCount,
  onAddTrainer,
  isCreateDisabled = false,
  statusOptions,
  selectedStatuses,
  onStatusFilterChange,
  questionTypeOptions,
  selectedQuestionTypes,
  onQuestionTypeFilterChange,
  onClearFilters,
  hasActiveFilters,
}) => {
  const t = useTranslations('trainer');

  return (
    <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
      <div className="space-y-3 max-md:space-y-2">
        <div className="flex items-center space-x-3">
          <h1 className="text-3xl font-bold text-foreground max-md:text-[26px] max-md:font-semibold">{t('title')}</h1>
          <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-sm font-medium text-accent-foreground max-md:text-[13px] max-md:font-semibold">
            {totalCount}
            {' '}
            {t('total')}
          </span>
        </div>

        <p className="text-muted-foreground max-md:text-[13px] max-md:leading-relaxed">
          {t('subtitle')}
        </p>
      </div>

      <div className="flex items-center gap-3 max-md:w-full max-md:flex-wrap">
        {/* Desktop only: on phone the filter sits in the search row (see VocabTrainerList). */}
        <div className="max-md:hidden">
          <VocabTrainerFilter
            statusOptions={statusOptions}
            selectedStatuses={selectedStatuses}
            onStatusFilterChange={onStatusFilterChange}
            questionTypeOptions={questionTypeOptions}
            selectedQuestionTypes={selectedQuestionTypes}
            onQuestionTypeFilterChange={onQuestionTypeFilterChange}
            onClearFilters={onClearFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </div>
        <Button
          onClick={onAddTrainer}
          disabled={isCreateDisabled}
          className="bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 max-md:order-first max-md:h-11 max-md:w-full"
        >
          <AddCircle size={16} weight="BoldDuotone" className="mr-2" />
          {t('create')}
        </Button>
      </div>

      {/* Phone only: quick chips reuse the status filter, so they show the same choices as the filter popover. */}
      <div
        role="group"
        aria-label={t('filterStatus')}
        className="hidden w-full gap-2 overflow-x-auto pb-1 max-md:flex"
      >
        <button
          type="button"
          aria-pressed={selectedStatuses.length === 0}
          onClick={() => onStatusFilterChange([])}
          className={`h-11 shrink-0 rounded-full px-4 text-sm font-medium transition-colors ${selectedStatuses.length === 0 ? 'bg-primary text-primary-foreground' : 'border border-border bg-card text-foreground'}`}
        >
          {t('allStatuses')}
        </button>
        {statusOptions.map((option) => {
          const isActive = selectedStatuses.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onStatusFilterChange(
                isActive
                  ? selectedStatuses.filter(value => value !== option.value)
                  : [...selectedStatuses, option.value],
              )}
              className={`h-11 shrink-0 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors ${isActive ? 'bg-primary text-primary-foreground' : 'border border-border bg-card text-foreground'}`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default VocabTrainerHeader;
