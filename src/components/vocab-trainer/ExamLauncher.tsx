'use client';

import { PlayCircle } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useEffect, useReducer } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { getExamUrl, getReviewUrl } from '@/constants/vocab-trainer';
import { EQuestionType, ETrainerMode } from '@/enum/vocab-trainer';
import { cn } from '@/libs/utils';
import type { ExamLauncherProps } from '@/types/vocab-trainer';
import { getExamCooldownRemainingSeconds, markExamCooldownNow } from '@/utils/exam-cooldown';

const ExamLauncher: React.FC<ExamLauncherProps> = ({ trainerId, questionType, mode, className }) => {
  const t = useTranslations('trainer.launcher');
  const router = useRouter();
  const [, forceTick] = useReducer((value: number) => value + 1, 0);

  // Reviews are short and meant to be done every day, so neither flip cards nor spaced repetition wait for the exam cooldown.
  const isFsrs = mode === ETrainerMode.FSRS;
  const isFlipCard = isFsrs || questionType === EQuestionType.FLIP_CARD;
  const isDisabled = !isFlipCard && getExamCooldownRemainingSeconds() > 0;
  // Visible on phones as the accessible name, since tooltips do not open on touch.
  const label = isDisabled ? t('waitBeforeExam') : isFsrs ? t('startReview') : t('startExam');

  useEffect(() => {
    if (isFlipCard) {
      return;
    }

    const interval = setInterval(forceTick, 1000);

    return () => clearInterval(interval);
  }, [isFlipCard]);

  const handlePlayClick = () => {
    if (!trainerId || isDisabled) {
      return;
    }

    if (!isFlipCard) {
      markExamCooldownNow();
      forceTick();
    }

    router.push(isFsrs ? getReviewUrl(trainerId) : getExamUrl(trainerId, questionType));
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">
          <Button
            variant="ghost"
            size="icon"
            className={cn('h-8 w-8 rounded-lg hover:bg-success/15 max-md:h-11 max-md:w-11', className)}
            aria-label={label}
            onClick={handlePlayClick}
            disabled={isDisabled}
          >
            <PlayCircle size={16} weight="BoldDuotone" className="text-success" />
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="center">
        {label}
      </TooltipContent>
    </Tooltip>
  );
};

export default ExamLauncher;
