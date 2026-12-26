'use client';

import { PlayCircle } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { getReviewUrl } from '@/constants/vocab-trainer';
import { ETrainerMode } from '@/enum/vocab-trainer';
import { useStartTrainerExam } from '@/hooks/useStartTrainerExam';
import { cn } from '@/libs/utils';
import type { ExamLauncherProps } from '@/types/vocab-trainer';

const ExamLauncher: React.FC<ExamLauncherProps> = ({ trainerId, questionType, mode, className, busy = false, activeJobId = null, labeled = false }) => {
  const t = useTranslations('trainer.launcher');
  const router = useRouter();
  const { start, isStarting } = useStartTrainerExam(trainerId, questionType, activeJobId);

  const isFsrs = mode === ETrainerMode.FSRS;
  // Visible on phones as the accessible name, since tooltips do not open on touch.
  const label = isFsrs ? t('startReview') : t('startExam');
  // While a job runs, the label says why the button is off.
  const shownLabel = busy && !isFsrs ? t('busy') : label;

  const handlePlayClick = () => {
    if (!trainerId) {
      return;
    }

    // Exam start does not wait on the exam page: the list shows the generation job.
    if (isFsrs) {
      router.push(getReviewUrl(trainerId));
      return;
    }
    void start();
  };

  if (labeled) {
    // Desktop rows say "Start exam" for both modes, the same as classic.
    const labeledText = busy ? t('busy') : t('startExam');
    return (
      <Button
        size="sm"
        className={cn('h-8 rounded-lg bg-success text-success-foreground hover:bg-success/90 max-md:h-11', className)}
        aria-label={labeledText}
        disabled={isStarting || busy}
        onClick={handlePlayClick}
      >
        <PlayCircle size={16} weight="BoldDuotone" />
        {labeledText}
      </Button>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">
          <Button
            variant="ghost"
            size="icon"
            className={cn('h-8 w-8 rounded-lg hover:bg-success/15 max-md:h-11 max-md:w-11', className)}
            aria-label={shownLabel}
            disabled={isStarting || (busy && !isFsrs)}
            onClick={handlePlayClick}
          >
            <PlayCircle size={16} weight="BoldDuotone" className="text-success" />
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="center">
        {shownLabel}
      </TooltipContent>
    </Tooltip>
  );
};

export default ExamLauncher;
