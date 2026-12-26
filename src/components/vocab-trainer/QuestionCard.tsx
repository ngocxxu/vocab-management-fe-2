'use client';

import type { QuestionCardProps } from '@/types/vocab-trainer';
import React from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/libs/utils';

/** Question text and answer options. Each option shows its number 1-4, the same key you press. Mark unsure sits in ExamQuestionPanel. */
const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  selectedAnswer,
  onAnswerSelect,
}) => {
  const t = useTranslations('trainer.question');

  return (
    <div className="space-y-6 sm:space-y-8">
      <h2 className="text-center text-xl leading-snug font-bold text-foreground sm:text-3xl lg:text-4xl">
        {question.content}
      </h2>

      <div className="space-y-4">
        <p className="text-center text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          <span className="hidden sm:inline">{t('chooseAnswerKeys')}</span>
          <span className="sm:hidden">{t('chooseAnswer')}</span>
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {question.options && question.options.map((option, index) => {
            const isSelected = selectedAnswer === option.value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onAnswerSelect(option.value)}
                className={cn(
                  'flex min-h-[64px] w-full items-center gap-4 rounded-2xl border-2 bg-card p-3 text-left transition-all duration-200 sm:min-h-[84px] sm:p-4 sm:pr-5',
                  isSelected
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border hover:border-primary/50 hover:bg-muted/40',
                )}
              >
                <span
                  className={cn(
                    'flex size-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold transition-colors',
                    isSelected ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary',
                  )}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 text-base font-semibold whitespace-normal text-foreground sm:text-lg">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
