'use client';

import { ClockCircle, Target } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React from 'react';
import AutoNextSwitch from './AutoNextSwitch';
import { formatExamTime } from './exam-ui-utils';

export type ExamHeaderProps = {
  trainerName: string;
  currentQuestion: number;
  totalQuestions: number;
  answeredCount: number;
  timeRemaining: number;
  level?: string;
  /** Auto-next switch in the progress row. Hidden when no toggle handler is passed. */
  autoNext?: boolean;
  onToggleAutoNext?: () => void;
};

/**
 * Exam top section. Desktop shows the trainer card with the timer. Both sizes show the progress bar.
 * On phones the name, level and timer are in the top bar (ExamMobileExitBar) instead.
 */
const ExamHeader: React.FC<ExamHeaderProps> = ({
  trainerName,
  currentQuestion,
  totalQuestions,
  answeredCount,
  timeRemaining,
  level = 'STANDARD',
  autoNext = false,
  onToggleAutoNext,
}) => {
  const t = useTranslations('trainer.header');

  const progressPercentage = totalQuestions > 0 ? (currentQuestion / totalQuestions) * 100 : 0;
  const percent = Math.round(progressPercentage);

  return (
    <div className="space-y-5">
      <div className="hidden items-center justify-between gap-6 rounded-2xl border border-border bg-card p-6 md:flex">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Target size={28} weight="BoldDuotone" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="truncate text-2xl font-bold text-foreground lg:text-3xl">
                {trainerName}
              </h1>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold tracking-wide text-primary uppercase">
                {t('level', { level })}
              </span>
            </div>
            <p className="mt-1 text-sm font-medium tracking-wide text-muted-foreground uppercase">
              {t('questionOf', { current: currentQuestion, total: totalQuestions })}
            </p>
          </div>
        </div>

        {onToggleAutoNext && <AutoNextSwitch checked={autoNext} onToggle={onToggleAutoNext} className="ml-auto" />}
        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 px-5 py-3">
          <ClockCircle size={24} weight="BoldDuotone" className="text-primary" />
          <div>
            <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
              {t('timeRemaining')}
            </p>
            <p className="font-mono text-2xl font-bold text-foreground">
              {formatExamTime(timeRemaining)}
            </p>
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between gap-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          <span className="hidden md:inline">{t('progress')}</span>
          <span>{t('percentCompleteAnswered', { percent, answered: answeredCount, total: totalQuestions })}</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-primary/15">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default ExamHeader;
