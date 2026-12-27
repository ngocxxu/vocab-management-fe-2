'use client';

import type { TVocabTrainer } from '@/types/vocab-trainer';
import { useTranslations } from 'next-intl';
import React from 'react';
import { Button } from '@/shared/ui/button';
import { cn } from '@/libs/utils';
import { SelectToggle } from '@/components/shared/SelectToggle';
import { ETrainerMode } from '@/enum/vocab-trainer';
import { getTrainerJobView } from '@/utils/trainer-job-status';
import FsrsTrainerStatus from './FsrsTrainerStatus';
import { TrainerTypeBadge } from './TrainerBadges';
import TrainerRowActions from './TrainerRowActions';
import TrainerStatusCell from './TrainerStatusCell';

export type VocabTrainerCardProps = Readonly<{
  trainer: TVocabTrainer;
  isSelected: boolean;
  onToggleSelected: (checked: boolean) => void;
  onEdit: (trainer: TVocabTrainer) => void;
  onStartNewCycle: (trainer: TVocabTrainer) => void;
  onOpenReminderPrompt: (trainer: TVocabTrainer) => void;
}>;

/**
 * Phone version of one trainer (below md). Same data and actions as the table row.
 * The footer is the desktop row's own button set: the ... menu on the left and the main button on the right.
 */
const VocabTrainerCard: React.FC<VocabTrainerCardProps> = ({
  trainer,
  isSelected,
  onToggleSelected,
  onEdit,
  onStartNewCycle,
  onOpenReminderPrompt,
}) => {
  const t = useTranslations();
  const isFsrs = trainer.mode === ETrainerMode.FSRS;
  const vocabCount = trainer.vocabAssignments?.length ?? 0;
  const view = getTrainerJobView(trainer);

  return (
    <article className={cn('space-y-3 rounded-xl bg-card p-4 text-card-foreground shadow-sm', isSelected ? 'border-2 border-primary/50' : 'border border-border')}>
      <div className="flex items-start gap-2">
        <SelectToggle
          checked={isSelected}
          onCheckedChange={onToggleSelected}
          label={t('trainer.columns.selectRow')}
        />
        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 className="text-base leading-snug font-semibold break-words text-foreground">{trainer.name}</h3>
          <div className="flex flex-wrap items-center gap-2">
            <TrainerTypeBadge questionType={trainer.questionType} />
            <span className="text-sm text-muted-foreground">{t('trainer.vocabCount', { count: vocabCount })}</span>
          </div>
          {isFsrs && <FsrsTrainerStatus trainer={trainer} />}
          {view.kind === 'generating' && (
            <div
              role="progressbar"
              aria-label={t('trainer.job.progressLabel', { name: trainer.name })}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={view.percent}
              className="h-1.5 overflow-hidden rounded-full bg-muted"
            >
              <div className="h-full rounded-full bg-primary transition-all duration-500 ease-out" style={{ width: `${view.percent}%` }} />
            </div>
          )}
          {trainer.reminderPromptPending && (
            <Button variant="outline" size="sm" className="h-11 rounded-lg" onClick={() => onOpenReminderPrompt(trainer)}>
              {t('trainer.prompt.openButton')}
            </Button>
          )}
        </div>
        <TrainerStatusCell trainer={trainer} showActions={false} />
      </div>

      <div className="border-t border-border pt-3">
        <TrainerRowActions trainer={trainer} layout="card" onEdit={onEdit} onStartNewCycle={onStartNewCycle} />
      </div>
    </article>
  );
};

export default VocabTrainerCard;
