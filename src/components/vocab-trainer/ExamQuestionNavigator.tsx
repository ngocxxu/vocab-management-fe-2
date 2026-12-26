'use client';

import { CheckCircle, Widget } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/dialog';
import { cn } from '@/libs/utils';

type TNavigatorFilter = 'all' | 'unanswered' | 'unsure';

export type ExamQuestionNavigatorProps = {
  totalCount: number;
  /** 0-based index of the question on screen. */
  currentIndex: number;
  answeredIndexes: ReadonlySet<number>;
  unsureIndexes: ReadonlySet<number>;
  onJump: (index: number) => void;
  /** Omit to hide the submit button. */
  submit?: {
    onSubmit: () => void;
    canSubmit: boolean;
    submitting?: boolean;
  };
};

/** Grid of question numbers with filters, legend and submit. Desktop side panel and phone dialog. */
const ExamQuestionNavigator: React.FC<ExamQuestionNavigatorProps> = ({
  totalCount,
  currentIndex,
  answeredIndexes,
  unsureIndexes,
  onJump,
  submit,
}) => {
  const t = useTranslations('trainer.exam');
  const [filter, setFilter] = useState<TNavigatorFilter>('all');

  const answeredCount = answeredIndexes.size;
  const unsureCount = unsureIndexes.size;
  const unansweredCount = totalCount - answeredCount;

  const visibleIndexes = Array.from({ length: totalCount }, (_, index) => index).filter((index) => {
    if (filter === 'unanswered') {
      return !answeredIndexes.has(index);
    }
    if (filter === 'unsure') {
      return unsureIndexes.has(index);
    }
    return true;
  });

  const filters: { value: TNavigatorFilter; label: string }[] = [
    { value: 'all', label: `${t('filterAll')} (${totalCount})` },
    { value: 'unanswered', label: `${t('unanswered')} (${unansweredCount})` },
    { value: 'unsure', label: `${t('unsure')} (${unsureCount})` },
  ];

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground">{t('questionNavigator')}</h2>
        <span className="text-sm text-muted-foreground">{t('navigatorTotal', { count: totalCount })}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {filters.map(item => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            aria-pressed={filter === item.value}
            className={cn(
              'rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
              filter === item.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-8 gap-2">
        {visibleIndexes.map((index) => {
          const isCurrent = index === currentIndex;
          const isUnsure = unsureIndexes.has(index);
          const isAnswered = answeredIndexes.has(index);

          return (
            <button
              key={index}
              type="button"
              onClick={() => onJump(index)}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'flex aspect-square items-center justify-center rounded-lg border text-sm font-bold transition-colors',
                isCurrent && 'border-primary bg-primary text-primary-foreground',
                !isCurrent && isUnsure && 'border-destructive/40 bg-destructive/10 text-destructive',
                !isCurrent && !isUnsure && isAnswered && 'border-primary/40 bg-primary/10 text-primary',
                !isCurrent && !isUnsure && !isAnswered && 'border-border bg-muted/50 text-muted-foreground hover:text-foreground',
              )}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="size-3 rounded border border-primary/40 bg-primary/10" />
          {`${t('answered')} (${answeredCount})`}
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded border border-destructive/40 bg-destructive/10" />
          {`${t('unsure')} (${unsureCount})`}
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded border border-border bg-muted/50" />
          {`${t('unanswered')} (${unansweredCount})`}
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded bg-primary" />
          {`${t('current')} (#${currentIndex + 1})`}
        </span>
      </div>

      {submit && (
        <Button
          type="button"
          onClick={submit.onSubmit}
          disabled={!submit.canSubmit || submit.submitting}
          className="mt-5 h-12 w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          <CheckCircle size={20} weight="BoldDuotone" aria-hidden="true" />
          {`${t('finishSubmit')} (${answeredCount} / ${totalCount})`}
        </Button>
      )}
    </div>
  );
};

type ExamNavigatorSummaryProps = {
  totalCount: number;
  answeredCount: number;
  unsureCount: number;
  onOpen: () => void;
};

/** Phone-only summary card under the question. Opens the navigator dialog. */
export const ExamNavigatorSummary: React.FC<ExamNavigatorSummaryProps> = ({
  totalCount,
  answeredCount,
  unsureCount,
  onOpen,
}) => {
  const t = useTranslations('trainer.exam');

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 md:hidden">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Widget size={22} weight="BoldDuotone" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-foreground">{t('questionNavigator')}</p>
        <p className="truncate text-sm text-muted-foreground">
          {t('navigatorSummary', {
            answered: answeredCount,
            unsure: unsureCount,
            left: totalCount - answeredCount,
          })}
        </p>
      </div>
      <Button type="button" variant="ghost" onClick={onOpen} className="shrink-0 font-semibold text-primary">
        {t('viewAll')}
      </Button>
    </div>
  );
};

type ExamNavigatorDialogProps = ExamQuestionNavigatorProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Phone-only navigator in a dialog. Opened from the summary card or the bottom bar. */
export const ExamNavigatorDialog: React.FC<ExamNavigatorDialogProps> = ({ open, onOpenChange, ...navigatorProps }) => {
  const t = useTranslations('trainer.exam');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogTitle className="sr-only">{t('questionNavigator')}</DialogTitle>
        <ExamQuestionNavigator {...navigatorProps} />
      </DialogContent>
    </Dialog>
  );
};

export default ExamQuestionNavigator;
