'use client';

import { Eye } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { regradeVocabTrainerExam } from '@/actions/vocab-trainers';
import { getStoredResultUrl } from '@/constants/vocab-trainer';
import { ETrainerMode } from '@/enum/vocab-trainer';
import { logger } from '@/libs/Logger';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import type { TVocabTrainer } from '@/types/vocab-trainer';
import { getRegradeOptions } from '@/utils/exam-regrade';

type TrainerResultPartProps = {
  trainer: TVocabTrainer;
};

type TrainerPreviewButtonProps = TrainerResultPartProps & {
  /** `table` keeps the desktop row markup. `card` uses the phone card icon size and 44px hit area. */
  variant?: 'table' | 'card';
};

const TABLE_PREVIEW_CLASS = 'h-8 w-8 rounded-lg hover:bg-accent max-md:h-11 max-md:w-11';
const CARD_PREVIEW_CLASS = 'h-11 w-11 rounded-lg hover:bg-accent';

/** Returns the saved result URL only when grading finished. FSRS trainers have no saved result. */
export const getPreviewUrl = (trainer: TVocabTrainer): string | null => {
  if (trainer.mode === ETrainerMode.FSRS || trainer.gradingStatus !== 'graded') {
    return null;
  }
  return getStoredResultUrl(trainer.id, trainer.questionType);
};

/** Eye icon button that opens a saved result (translation audio, fill-in-blank). Renders nothing when there is no result to preview. */
export const TrainerPreviewButton: React.FC<TrainerPreviewButtonProps> = ({ trainer, variant = 'table' }) => {
  const t = useTranslations('trainer.regrade');
  const router = useRouter();

  const previewUrl = getPreviewUrl(trainer);
  if (previewUrl === null) {
    return null;
  }

  const isCard = variant === 'card';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={isCard ? CARD_PREVIEW_CLASS : TABLE_PREVIEW_CLASS}
          aria-label={t('preview')}
          onClick={() => router.push(previewUrl)}
        >
          <Eye size={16} weight="BoldDuotone" className="text-primary" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="center">
        {t('preview')}
      </TooltipContent>
    </Tooltip>
  );
};

/** Failed badge and Chấm lại button. Renders nothing unless grading failed. */
/** `showBadge` is false in the desktop row, where the status column already shows Failed. */
export const TrainerRegradeButton: React.FC<TrainerResultPartProps & { showBadge?: boolean }> = ({ trainer, showBadge = true }) => {
  const t = useTranslations('trainer.regrade');
  const router = useRouter();
  const [isBusy, setIsBusy] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (trainer.mode === ETrainerMode.FSRS || trainer.gradingStatus !== 'grading_failed') {
    return null;
  }

  const regrade = getRegradeOptions({ gradingStatus: trainer.gradingStatus, regradeCount: trainer.regradeCount ?? 0 });

  const handleRegrade = async () => {
    setIsBusy(true);
    try {
      await regradeVocabTrainerExam(trainer.id);
      toast.success(t('started'));
      startTransition(() => router.refresh());
    } catch (error) {
      logger.warn('Regrade from the list failed', { error, trainerId: trainer.id });
      toast.error(t('error'));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <>
      {showBadge && <Badge variant="destructive">{t('badge')}</Badge>}
      <Button
        variant="outline"
        size="sm"
        className="max-md:h-11"
        disabled={!regrade.canRegrade || isBusy || isPending}
        title={regrade.isExhausted ? t('exhausted') : undefined}
        onClick={() => void handleRegrade()}
      >
        {t('button')}
      </Button>
    </>
  );
};

/**
 * Row actions for AI-graded trainers, used by the desktop table. Preview opens a saved result. A failed grading shows the badge and Chấm lại.
 */
const TrainerResultActions: React.FC<TrainerResultPartProps> = ({ trainer }) => {
  if (trainer.mode === ETrainerMode.FSRS) {
    return null;
  }

  const isFailed = trainer.gradingStatus === 'grading_failed';
  const canPreview = getPreviewUrl(trainer) !== null;

  if (!isFailed && !canPreview) {
    return null;
  }

  return (
    <div className="flex items-center space-x-2">
      <TrainerPreviewButton trainer={trainer} />
      <TrainerRegradeButton trainer={trainer} />
    </div>
  );
};

export default TrainerResultActions;
