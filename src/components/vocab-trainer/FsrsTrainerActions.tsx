'use client';

import type { TVocabTrainer } from '@/types/vocab-trainer';
import { Chart } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import React from 'react';
import { Button } from '@/shared/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip';
import { ETrainerMode } from '@/enum/vocab-trainer';
import { isCycleEnded } from '@/utils/fsrs-review';
import ExamLauncher from './ExamLauncher';

const TABLE_STATS_CLASS = 'h-8 w-8 rounded-lg hover:bg-accent max-md:h-11 max-md:w-11';
const CARD_STATS_CLASS = 'h-11 w-11 rounded-lg hover:bg-accent';

type TrainerStatsButtonProps = Readonly<{
  trainer: TVocabTrainer;
  /** `table` keeps the desktop row markup. `card` uses the phone card icon size and 44px hit area. */
  variant?: 'table' | 'card';
}>;

/** Chart icon link to the trainer Stats page. Used alone in the phone card's left icon group. */
export const TrainerStatsButton: React.FC<TrainerStatsButtonProps> = ({ trainer, variant = 'table' }) => {
  const t = useTranslations('trainer.fsrs.actions');
  const isCard = variant === 'card';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button asChild variant="ghost" size="icon" className={isCard ? CARD_STATS_CLASS : TABLE_STATS_CLASS}>
          <Link href={`/vocab-trainer/${trainer.id}/stats`} aria-label={t('statsOf', { name: trainer.name })}>
            <Chart size={16} weight="BoldDuotone" className="text-muted-foreground" />
          </Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="center">{t('stats')}</TooltipContent>
    </Tooltip>
  );
};

type FsrsTrainerActionsProps = Readonly<{
  trainer: TVocabTrainer;
  /** Opens the edit dialog, where the deadline can be moved. */
  onExtend: (trainer: TVocabTrainer) => void;
  /** Opens the dialog that starts a new cycle from this trainer. */
  onStartNewCycle: (trainer: TVocabTrainer) => void;
  /** Set to false when the stats icon is rendered elsewhere (phone card left group). Defaults to true (desktop table). */
  showStats?: boolean;
  /** Extra classes for the review launcher button (phone card passes a compact size). */
  launcherClassName?: string;
}>;

/** Review, or Extend and New cycle once the cycle has ended, and the Stats page. */
const FsrsTrainerActions: React.FC<FsrsTrainerActionsProps> = ({ trainer, onExtend, onStartNewCycle, showStats = true, launcherClassName }) => {
  const t = useTranslations('trainer.fsrs.actions');
  const ended = isCycleEnded(trainer.fsrsEndsAt, new Date());

  return (
    <>
      {ended
        ? (
            <>
              <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg max-md:h-11" onClick={() => onExtend(trainer)}>{t('extend')}</Button>
              <Button type="button" size="sm" className="h-8 rounded-lg max-md:h-11" onClick={() => onStartNewCycle(trainer)}>{t('newCycle')}</Button>
            </>
          )
        : <ExamLauncher trainerId={trainer.id} questionType={trainer.questionType} mode={ETrainerMode.FSRS} className={launcherClassName} />}
      {showStats && <TrainerStatsButton trainer={trainer} />}
    </>
  );
};

export default FsrsTrainerActions;
