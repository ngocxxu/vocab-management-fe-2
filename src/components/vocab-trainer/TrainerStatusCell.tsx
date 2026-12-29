'use client';

import type { TVocabTrainer } from '@/types/vocab-trainer';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useRef, useState } from 'react';
import { toast } from 'sonner';
import { cancelExamJob } from '@/actions/vocab-trainers';
import { useStartTrainerExam } from '@/hooks/useStartTrainerExam';
import { logger } from '@/libs/Logger';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import type { TTrainerJobView } from '@/utils/trainer-job-status';
import { getTrainerJobView } from '@/utils/trainer-job-status';
import { TrainerStatusBadge } from './TrainerBadges';
import { getTrainerJobText } from './trainer-job-text';

const ACTIVE_CLASS = 'bg-primary/15 text-primary';
const QUEUED_CLASS = 'bg-muted text-muted-foreground';
const DONE_CLASS = 'bg-success/15 text-success';
const FAILED_CLASS = 'bg-destructive/15 text-destructive';

const ACTION_BUTTON_CLASS = 'h-7 rounded-lg max-md:h-11';

/** Colour of a job state. The text comes from getTrainerJobText, shared with the row's main button. */
const getJobClassName = (kind: TTrainerJobView['kind']): string => {
  switch (kind) {
    case 'queued':
      return QUEUED_CLASS;
    case 'grading-failed':
    case 'generation-failed':
      return FAILED_CLASS;
    case 'ready':
      return DONE_CLASS;
    default:
      return ACTIVE_CLASS;
  }
};

type TStatusCellProps = Readonly<{
  trainer: TVocabTrainer;
  /** Retry and Cancel. The desktop row puts them in its own actions column, so it turns this off. */
  showActions?: boolean;
}>;

/** Status column cell. Shows the job state of the trainer, or the normal pass badge when no job is active. */
export const TrainerStatusCell: React.FC<TStatusCellProps> = ({ trainer, showActions = true }) => {
  const t = useTranslations('trainer.job');
  const router = useRouter();
  const { start, isStarting } = useStartTrainerExam(trainer.id, trainer.questionType);
  const [isCancelling, setIsCancelling] = useState(false);
  // Cancel leaves the row, so focus moves to the status text once the request is done.
  const statusRef = useRef<HTMLDivElement>(null);

  const view = getTrainerJobView(trainer);
  const jobId = trainer.queue?.jobId ?? null;
  // Cancel is offered for queued and generating jobs only. Grading runs to the end.
  const canCancel = jobId !== null && (view.kind === 'queued' || view.kind === 'creating' || view.kind === 'generating');

  const handleCancel = async () => {
    if (!jobId) {
      return;
    }
    setIsCancelling(true);
    try {
      const { outcome } = await cancelExamJob(trainer.id, jobId);
      // A running job is not over yet. The row shows "stopping" until the list has no active job.
      if (outcome === 'running') {
        toast.info(t('stopping'));
      } else {
        toast.success(t('cancelled'));
      }
      statusRef.current?.focus();
      router.refresh();
    } catch (error) {
      logger.warn('Cancel exam job failed', { error, trainerId: trainer.id, jobId });
      toast.error(t('cancelFailed'));
    } finally {
      setIsCancelling(false);
    }
  };

  // A graded row shows its normal pass or fail badge. The eye icon in the actions column opens the result.
  if (view.kind === 'idle' || view.kind === 'graded') {
    return <TrainerStatusBadge trainer={trainer} />;
  }

  // The text is shared with the row's main button, so both read the same. Never a queue position: only the estimate.
  const label = { text: getTrainerJobText(view, t), className: getJobClassName(view.kind) };
  // Creating, generation and grading always show a bar. Until batch progress is known (or when grading reports none) it runs
  // as an indeterminate bar, so no percent is faked.
  const showBar = view.kind === 'creating' || view.kind === 'generating' || view.kind === 'grading';
  const barPercent = view.kind === 'generating' || view.kind === 'grading' ? view.percent : null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="flex flex-col items-start gap-1">
        <div ref={statusRef} role="status" tabIndex={-1} className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Badge className={label.className}>{label.text}</Badge>
        </div>
        {showBar && (
          <div
            className="h-1.5 w-28 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label={t('progressLabel', { name: trainer.name })}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={barPercent ?? undefined}
          >
            {barPercent === null
              ? <div className="h-full w-1/3 animate-pulse rounded-full bg-primary/60" />
              : <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${barPercent}%` }} />}
          </div>
        )}
      </div>
      {showActions && view.kind === 'generation-failed' && (
        <Button variant="outline" size="sm" className={ACTION_BUTTON_CLASS} disabled={isStarting} onClick={() => void start()}>
          {t('retry')}
        </Button>
      )}
      {showActions && canCancel && (
        <Button
          variant="ghost"
          size="sm"
          className={ACTION_BUTTON_CLASS}
          disabled={isCancelling}
          aria-label={t('cancelAria', { name: trainer.name })}
          onClick={() => void handleCancel()}
        >
          {isCancelling ? t('stopping') : t('cancel')}
        </Button>
      )}
    </div>
  );
};

export default TrainerStatusCell;
