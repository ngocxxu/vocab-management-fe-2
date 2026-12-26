'use client';

import { AltArrowLeft, ClockCircle } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/alert-dialog';
import { Button } from '@/shared/ui/button';
import AutoNextSwitch from './AutoNextSwitch';
import { formatExamTime } from './exam-ui-utils';

const TRAINER_LIST_PATH = '/vocab-trainer';

type ExamMobileExitBarProps = {
  /** True when the user has already answered at least one question. */
  hasProgress: boolean;
  /** When set, the bar shows the trainer name, level and timer (the new exam layout). */
  trainerName?: string;
  level?: string;
  /** Seconds left. Only used with trainerName. */
  timeRemaining?: number;
  /** Auto-next switch beside the timer. Only used with trainerName. */
  autoNext?: boolean;
  onToggleAutoNext?: () => void;
};

/**
 * Phone-only exit bar for the exam screens. The app header and tab bar are hidden on exam routes,
 * so this bar is the only way back. It asks first when answers would be lost. Hidden from md up.
 */
const ExamMobileExitBar: React.FC<ExamMobileExitBarProps> = ({
  hasProgress,
  trainerName,
  level = 'STANDARD',
  timeRemaining = 0,
  autoNext = false,
  onToggleAutoNext,
}) => {
  const t = useTranslations('trainer.exam.exit');
  const tHeader = useTranslations('trainer.header');
  const router = useRouter();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const isCompact = trainerName !== undefined;

  const handleBack = () => {
    if (hasProgress) {
      setIsConfirmOpen(true);
      return;
    }
    router.push(TRAINER_LIST_PATH);
  };

  return (
    <div className="pt-safe sticky top-0 z-30 border-b border-border bg-card md:hidden">
      {isCompact
        ? (
            <div className="flex items-center gap-3 px-3 py-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                aria-label={t('back')}
                className="size-10 shrink-0 rounded-full bg-primary/10 text-primary hover:bg-primary/15"
              >
                <AltArrowLeft size={20} weight="BoldDuotone" aria-hidden="true" />
              </Button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold text-foreground">{trainerName}</p>
                <p className="text-xs font-bold tracking-wide text-primary uppercase">
                  {tHeader('level', { level })}
                </p>
              </div>
              {onToggleAutoNext && (
                <AutoNextSwitch checked={autoNext} onToggle={onToggleAutoNext} compact />
              )}
              <div className="flex shrink-0 items-center gap-2 rounded-full bg-primary/10 px-3 py-2 text-primary">
                <ClockCircle size={18} weight="BoldDuotone" aria-hidden="true" />
                <span className="font-mono text-sm font-bold">{formatExamTime(timeRemaining)}</span>
              </div>
            </div>
          )
        : (
            <div className="flex items-center px-2">
              <Button variant="ghost" onClick={handleBack} className="px-3">
                <AltArrowLeft size={20} weight="BoldDuotone" aria-hidden="true" />
                {t('back')}
              </Button>
            </div>
          )}

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('leaveTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('leaveDescription')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('keepGoing')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push(TRAINER_LIST_PATH)}>
              {t('leave')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ExamMobileExitBar;
