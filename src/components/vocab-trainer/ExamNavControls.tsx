'use client';

import { AltArrowLeft, AltArrowRight, CheckCircle, Widget } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React from 'react';
import { Button } from '@/shared/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip';
import { cn } from '@/libs/utils';

export type ExamNavControlsProps = {
  variant: 'desktop' | 'mobile';
  /** 0-based index of the question on screen. */
  currentIndex: number;
  totalCount: number;
  answeredCount: number;
  isFirst: boolean;
  isLast: boolean;
  onPrevious: () => void;
  onNext: () => void;
  /** Phone only: opens the question navigator from the "n / total" button. */
  onOpenNavigator: () => void;
  /** Shown instead of Next on the last question. */
  onSubmit: () => void;
  canSubmit: boolean;
  submitting?: boolean;
  submitLabel: string;
  /** Desktop keyboard hints shown on hover, for example the Enter keys. */
  previousHint?: React.ReactNode;
  nextHint?: React.ReactNode;
};

const ExamNavControls: React.FC<ExamNavControlsProps> = ({
  variant,
  currentIndex,
  totalCount,
  answeredCount,
  isFirst,
  isLast,
  onPrevious,
  onNext,
  onOpenNavigator,
  onSubmit,
  canSubmit,
  submitting = false,
  submitLabel,
  previousHint,
  nextHint,
}) => {
  const t = useTranslations('trainer.exam');
  const isMobile = variant === 'mobile';

  const previousButton = (
    <Button
      type="button"
      variant="outline"
      onClick={onPrevious}
      disabled={isFirst}
      className={cn(
        'h-12 rounded-xl border-border bg-background text-foreground hover:bg-muted',
        isMobile ? 'flex-none px-3' : 'px-6',
      )}
    >
      <AltArrowLeft size={20} weight="BoldDuotone" aria-hidden="true" />
      {t('previous')}
    </Button>
  );

  const primaryButton = isLast
    ? (
        <Button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit || submitting}
          className={cn(
            'h-12 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50',
            isMobile ? 'flex-1' : 'px-6',
          )}
        >
          <CheckCircle size={20} weight="BoldDuotone" aria-hidden="true" />
          {submitting ? t('submitting') : submitLabel}
        </Button>
      )
    : (
        <Button
          type="button"
          onClick={onNext}
          className={cn(
            'h-12 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90',
            isMobile ? 'flex-1' : 'px-6',
          )}
        >
          {t('next')}
          <AltArrowRight size={20} weight="BoldDuotone" aria-hidden="true" />
        </Button>
      );

  if (isMobile) {
    return (
      <nav
        aria-label={t('questionNavigator')}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] backdrop-blur md:hidden"
      >
        <div className="mx-auto flex max-w-xl items-center gap-3">
          {previousButton}
          <button
            type="button"
            onClick={onOpenNavigator}
            aria-label={t('questionNavigator')}
            className="flex h-12 flex-none items-center gap-2 rounded-xl border border-border bg-card px-4 font-bold text-foreground transition-colors hover:bg-muted"
          >
            <Widget size={18} weight="BoldDuotone" aria-hidden="true" className="text-primary" />
            <span>
              {currentIndex + 1}
              {' / '}
              {totalCount}
            </span>
          </button>
          {primaryButton}
        </div>
      </nav>
    );
  }

  const withHint = (button: React.ReactNode, hint?: React.ReactNode) => {
    if (!hint) {
      return button;
    }
    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent side="bottom" align="center">{hint}</TooltipContent>
      </Tooltip>
    );
  };

  return (
    <div className="flex items-center justify-between gap-4">
      {withHint(previousButton, previousHint)}

      <div className="text-center">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {t('answered')}
        </p>
        <p className="text-2xl font-bold text-foreground">
          {answeredCount}
          {' / '}
          {totalCount}
        </p>
      </div>

      {isLast ? primaryButton : withHint(primaryButton, nextHint)}
    </div>
  );
};

export default ExamNavControls;
