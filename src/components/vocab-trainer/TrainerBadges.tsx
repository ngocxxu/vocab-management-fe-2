'use client';

import type { TVocabTrainer } from '@/types/vocab-trainer';
import { useTranslations } from 'next-intl';
import React from 'react';
import { getQuestionTypeLabelKey } from '@/constants/vocab-trainer';
import { EQuestionType, ETrainerMode } from '@/enum/vocab-trainer';
import { Badge } from '@/shared/ui/badge';

const QUESTION_TYPE_BADGE_CLASSES: Record<string, string> = {
  [EQuestionType.FILL_IN_THE_BLANK]: 'bg-accent text-accent-foreground',
  [EQuestionType.MULTIPLE_CHOICE]: 'bg-primary/15 text-primary',
  [EQuestionType.FLIP_CARD]: 'bg-warning/20 text-warning-foreground',
  [EQuestionType.TRANSLATION_AUDIO]: 'bg-success/15 text-success',
  default: 'bg-muted text-muted-foreground',
};

const STATUS_LABEL_KEYS: Record<string, string> = {
  PENDING: 'trainer.status.pending',
  PASSED: 'trainer.status.passed',
  FAILED: 'trainer.status.failed',
};

const STATUS_BADGE_CLASSES: Record<string, string> = {
  PENDING: 'bg-warning/20 text-warning-foreground',
  PASSED: 'bg-success/15 text-success',
  FAILED: 'bg-destructive/15 text-destructive',
};

/** Status badge: Spaced repetition for FSRS, otherwise Pending, Passed n/max or Failed. */
export const TrainerStatusBadge: React.FC<Readonly<{ trainer: TVocabTrainer }>> = ({ trainer }) => {
  const t = useTranslations();

  // Pass or fail and the Passes belong to Classic; a spaced repetition trainer never "passes".
  if (trainer.mode === ETrainerMode.FSRS) {
    return <Badge className="bg-primary/15 text-primary">{t('trainer.spacedRepetition')}</Badge>;
  }
  const status = trainer.status;
  const passCount = trainer.reminderRepeat;
  // The total comes from the trainer (max passes, T), not from a fixed number.
  const maxPasses = trainer.reminderMaxRepeat;
  const statusLabel = STATUS_LABEL_KEYS[status] ? t(STATUS_LABEL_KEYS[status]) : status;
  const displayStatus = status === 'PASSED'
    ? `${statusLabel} ${Number.isFinite(passCount) ? passCount : 0}/${maxPasses}`
    : statusLabel;
  return (
    <Badge className={STATUS_BADGE_CLASSES[status] || 'bg-muted text-muted-foreground'}>
      {displayStatus}
    </Badge>
  );
};

/** Question type badge, coloured by type. */
export const TrainerTypeBadge: React.FC<Readonly<{ questionType: TVocabTrainer['questionType'] }>> = ({ questionType }) => {
  const t = useTranslations();
  const badgeClass = QUESTION_TYPE_BADGE_CLASSES[questionType] ?? QUESTION_TYPE_BADGE_CLASSES.default;
  const typeLabelKey = getQuestionTypeLabelKey(questionType);
  return (
    <Badge className={badgeClass}>
      {typeLabelKey ? t(typeLabelKey) : questionType}
    </Badge>
  );
};
