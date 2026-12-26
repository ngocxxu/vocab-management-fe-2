'use client';

import { Flag } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React from 'react';
import { Button } from '@/shared/ui/button';
import { cn } from '@/libs/utils';

export type ExamQuestionPanelProps = {
  questionLabel: string;
  isUnsure: boolean;
  onToggleUnsure: () => void;
  /** Desktop footer (Previous / progress / Next). Phones use the fixed ExamNavControls bar instead. */
  footer?: React.ReactNode;
  children: React.ReactNode;
};

/** Question card shared by all exam types: number pill, Mark unsure toggle, body, desktop footer. */
const ExamQuestionPanel: React.FC<ExamQuestionPanelProps> = ({
  questionLabel,
  isUnsure,
  onToggleUnsure,
  footer,
  children,
}) => {
  const t = useTranslations('trainer.exam');

  return (
    <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-8 lg:p-10">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold tracking-wide text-primary uppercase">
          {questionLabel}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-pressed={isUnsure}
          onClick={onToggleUnsure}
          className={cn(
            'h-9 gap-2 rounded-xl px-3',
            isUnsure
              ? 'border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive'
              : 'border-border bg-background text-foreground hover:bg-muted',
          )}
        >
          <Flag size={18} weight="BoldDuotone" aria-hidden="true" />
          {isUnsure ? t('unsure') : t('markUnsure')}
        </Button>
      </div>

      <div className="mt-6 sm:mt-8">{children}</div>

      {footer && (
        <div className="mt-8 hidden border-t border-border pt-6 md:block">
          {footer}
        </div>
      )}
    </section>
  );
};

export default ExamQuestionPanel;
