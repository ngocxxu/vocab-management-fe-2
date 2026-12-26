'use client';

import type { TVocabTrainer } from '@/types/vocab-trainer';
import { Pen } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React from 'react';
import { deleteVocabTrainer } from '@/actions/vocab-trainers';
import { Button } from '@/shared/ui/button';
import { cn } from '@/libs/utils';
import { SelectToggle } from '@/components/shared/SelectToggle';
import { DeleteActionButton } from '@/shared/ui/shared';
import { ETrainerMode } from '@/enum/vocab-trainer';
import { hasActiveTrainerJob, isTrainerEditLocked } from '@/utils/trainer-job-status';
import ExamLauncher from './ExamLauncher';
import FsrsTrainerActions, { TrainerStatsButton } from './FsrsTrainerActions';
import FsrsTrainerStatus from './FsrsTrainerStatus';
import { TrainerTypeBadge } from './TrainerBadges';
import { TrainerPreviewButton, TrainerRegradeButton } from './TrainerResultActions';
import TrainerStatusCell from './TrainerStatusCell';

export type VocabTrainerCardProps = Readonly<{
  trainer: TVocabTrainer;
  isSelected: boolean;
  onToggleSelected: (checked: boolean) => void;
  onEdit: (trainer: TVocabTrainer) => void;
  onStartNewCycle: (trainer: TVocabTrainer) => void;
  onOpenReminderPrompt: (trainer: TVocabTrainer) => void;
  onDeleted: () => void;
}>;

/**
 * Phone footer: icon buttons are drawn at 36px, and a pseudo-element extends each tap area to 44px.
 * Only below md. The descendant selector beats the h-11 / max-md:h-11 classes that the child buttons carry.
 */
const PHONE_FOOTER_BUTTON_CLASS = 'max-md:[&_button]:relative max-md:[&_button]:h-9 max-md:[&_button]:w-9 max-md:[&_button]:before:absolute max-md:[&_button]:before:-inset-1 max-md:[&_button]:before:content-[\'\']';
const PHONE_FOOTER_LINK_CLASS = 'max-md:[&_a]:relative max-md:[&_a]:h-9 max-md:[&_a]:w-9 max-md:[&_a]:before:absolute max-md:[&_a]:before:-inset-1 max-md:[&_a]:before:content-[\'\']';

/**
 * Phone version of one trainer row (below md). Same data and actions as the table row.
 * Touch targets stay 44px: the checkbox and the footer icon buttons get their 44px hit area from a pseudo-element.
 */
const VocabTrainerCard: React.FC<VocabTrainerCardProps> = ({
  trainer,
  isSelected,
  onToggleSelected,
  onEdit,
  onStartNewCycle,
  onOpenReminderPrompt,
  onDeleted,
}) => {
  const t = useTranslations();
  const isFsrs = trainer.mode === ETrainerMode.FSRS;
  const vocabCount = trainer.vocabAssignments?.length ?? 0;

  return (
    <article className={cn('space-y-3 rounded-xl bg-card p-4 text-card-foreground shadow-sm', isSelected ? 'border-2 border-primary/50' : 'border border-border')}>
      <div className="flex items-start justify-between gap-1.5">
        {/* Uses SelectToggle's own negative margin (as in the Conflict card), so it takes less width and the badges fit on one line. */}
        <SelectToggle
          checked={isSelected}
          onCheckedChange={onToggleSelected}
          label={t('trainer.columns.selectRow')}
        />
        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 className="text-base leading-snug font-semibold break-words text-foreground">{trainer.name}</h3>
          {/* Phone only: badges use px-1.5 (Badge default px-2) so both fit on one line next to the count pill. */}
          <div className="flex flex-wrap items-center gap-1.5 max-md:[&_[data-slot=badge]]:px-1.5">
            <TrainerStatusCell trainer={trainer} />
            <TrainerTypeBadge questionType={trainer.questionType} />
          </div>
          {isFsrs && <FsrsTrainerStatus trainer={trainer} />}
          {trainer.reminderPromptPending && (
            <Button variant="outline" size="sm" className="h-11 rounded-lg" onClick={() => onOpenReminderPrompt(trainer)}>
              {t('trainer.prompt.openButton')}
            </Button>
          )}
        </div>
        <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-xs font-semibold whitespace-nowrap text-muted-foreground">
          {t('trainer.vocabCount', { count: vocabCount })}
        </span>
      </div>

      <div className={cn('flex items-center justify-between gap-2 border-t border-border pt-2.5 max-md:pt-1.5', PHONE_FOOTER_BUTTON_CLASS, PHONE_FOOTER_LINK_CLASS)}>
        {/* Delete sits left, same as the Conflict card footer. */}
        <DeleteActionButton
          itemId={trainer.id}
          itemName={t('trainer.bulk.name')}
          onDelete={async (id: string) => {
            await deleteVocabTrainer(id);
          }}
          onSuccess={onDeleted}
          successMessage={t('trainer.toast.deleted')}
          errorMessage={t('trainer.toast.deleteFailed')}
        />
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <div className="flex items-center gap-1">
            <TrainerPreviewButton trainer={trainer} variant="card" />
            {isFsrs && <TrainerStatsButton trainer={trainer} variant="card" />}
            <Button
              variant="ghost"
              size="icon"
              className="rounded-lg hover:bg-accent"
              aria-label={t('trainer.dialog.editTitle')}
              disabled={isTrainerEditLocked(trainer)}
              onClick={() => onEdit(trainer)}
            >
              <Pen size={16} weight="BoldDuotone" className="text-muted-foreground" />
            </Button>
            <TrainerRegradeButton trainer={trainer} />
          </div>
          {isFsrs
            ? <FsrsTrainerActions trainer={trainer} onExtend={onEdit} onStartNewCycle={onStartNewCycle} showStats={false} />
            : <ExamLauncher trainerId={trainer.id} questionType={trainer.questionType} busy={hasActiveTrainerJob(trainer)} activeJobId={trainer.queue?.jobId ?? null} />}
        </div>
      </div>
    </article>
  );
};

export default VocabTrainerCard;
