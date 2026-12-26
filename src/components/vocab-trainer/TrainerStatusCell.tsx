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
import { formatEstimateMinutes, getTrainerJobView } from '@/utils/trainer-job-status';
import { TrainerStatusBadge } from './TrainerBadges';

const ACTIVE_CLASS = 'bg-primary/15 text-primary';
const QUEUED_CLASS = 'bg-muted text-muted-foreground';
const DONE_CLASS = 'bg-success/15 text-success';
const FAILED_CLASS = 'bg-destructive/15 text-destructive';

const ACTION_BUTTON_CLASS = 'h-7 rounded-lg max-md:h-11';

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

  // Text and colour for the job state. Never a queue position: only the estimate.
  const label = ((): { text: string; className: string } => {
    switch (view.kind) {
      case 'queued':
        return view.estimateSeconds === null
          ? { text: t('queuedNoEstimate'), className: QUEUED_CLASS }
          : { text: t('queued', { minutes: formatEstimateMinutes(view.estimateSeconds) }), className: QUEUED_CLASS };
      case 'stopping':
        return { text: t('stopping'), className: ACTIVE_CLASS };
      case 'creating':
        return { text: t('creating'), className: ACTIVE_CLASS };
      case 'generating':
        return { text: t('generating', { percent: view.percent }), className: ACTIVE_CLASS };
      case 'grading':
        return { text: t('grading'), className: ACTIVE_CLASS };
      case 'grading-failed':
        return { text: t('gradingFailed'), className: FAILED_CLASS };
      case 'generation-failed':
        return { text: t('failed'), className: FAILED_CLASS };
      case 'ready':
        return { text: t('ready'), className: DONE_CLASS };
    }
  })();

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="flex flex-col items-start gap-1">
        <div ref={statusRef} role="status" tabIndex={-1} className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Badge className={label.className}>{label.text}</Badge>
        </div>
        {view.kind === 'generating' && (
          <div
            className="h-1.5 w-28 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label={t('progressLabel', { name: trainer.name })}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={view.percent}
          >
            <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${view.percent}%` }} />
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
