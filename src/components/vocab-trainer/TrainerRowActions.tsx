'use client';

import type { TVocabTrainer } from '@/types/vocab-trainer';
import { CalendarMark, Chart, CloseCircle, DocumentAdd, Eye, MenuDots, Pen, PlayCircle, Refresh, RestartCircle, TrashBin2 } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { cancelExamJob, deleteVocabTrainer } from '@/actions/vocab-trainers';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ETrainerMode } from '@/enum/vocab-trainer';
import { useStartTrainerExam } from '@/hooks/useStartTrainerExam';
import { logger } from '@/libs/Logger';
import { Button } from '@/shared/ui/button';
import { isCycleEnded } from '@/utils/fsrs-review';
import { getTrainerJobView, hasActiveTrainerJob, hasNoAiJob } from '@/utils/trainer-job-status';
import ExamLauncher from './ExamLauncher';
import { getPreviewUrl, TrainerRegradeButton } from './TrainerResultActions';
import { getTrainerJobText } from './trainer-job-text';

const ACTION_CLASS = 'h-8 rounded-lg max-md:h-11';
const MENU_TRIGGER_CLASS = 'h-8 w-8 rounded-lg hover:bg-accent max-md:h-11 max-md:w-11';

type TRowActionsProps = Readonly<{
  trainer: TVocabTrainer;
  /** Opens the edit dialog. */
  onEdit: (trainer: TVocabTrainer) => void;
  /** Opens the dialog that starts a new cycle from this trainer (spaced repetition only). */
  onStartNewCycle: (trainer: TVocabTrainer) => void;
  /** 'card' is the phone card footer: the ... menu on the left, the main button on the right. */
  layout?: 'row' | 'card';
}>;

/**
 * Desktop row actions. One main button shows the next step for the trainer's state.
 * The ... menu holds the rest: edit, result, cancel, stats and delete.
 */
export const TrainerRowActions: React.FC<TRowActionsProps> = ({ trainer, onEdit, onStartNewCycle, layout = 'row' }) => {
  const t = useTranslations();
  const tJob = useTranslations('trainer.job');
  const router = useRouter();
  const jobId = trainer.queue?.jobId ?? null;
  const { start, isStarting } = useStartTrainerExam(trainer.id, trainer.questionType, jobId);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isFsrs = trainer.mode === ETrainerMode.FSRS;
  const isEnded = isFsrs && isCycleEnded(trainer.fsrsEndsAt, new Date());
  const view = getTrainerJobView(trainer);
  const canCancel = jobId !== null && (view.kind === 'queued' || view.kind === 'creating' || view.kind === 'generating');
  // Any active job locks Edit, Delete, View result and Start exam. Only Cancel stays, and only while queued, creating or generating.
  const isLocked = hasActiveTrainerJob(trainer);
  const previewUrl = getPreviewUrl(trainer);
  // The seen flag is stored on the backend, so every device shows the same main button.
  const isResultUnseen = previewUrl !== null && !trainer.isResultSeen;

  const handleCancel = async () => {
    if (!jobId) {
      return;
    }
    setIsCancelling(true);
    try {
      const { outcome } = await cancelExamJob(trainer.id, jobId);
      // A running job is not over yet. The row shows "stopping" until the list has no active job.
      if (outcome === 'running') {
        toast.info(t('trainer.job.stopping'));
      } else {
        toast.success(t('trainer.job.cancelled'));
      }
      router.refresh();
    } catch (error) {
      logger.warn('Cancel exam job failed', { error, trainerId: trainer.id, jobId });
      toast.error(t('trainer.job.cancelFailed'));
    } finally {
      setIsCancelling(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteVocabTrainer(trainer.id);
      toast.success(t('trainer.toast.deleted'));
      setIsDeleteOpen(false);
      router.refresh();
    } catch (error) {
      logger.warn('Delete trainer failed', { error, trainerId: trainer.id });
      toast.error(t('trainer.toast.deleteFailed'));
    } finally {
      setIsDeleting(false);
    }
  };

  const renderPrimary = (): React.ReactNode => {
    if (isFsrs) {
      return isEnded
        ? (
            <Button variant="secondary" size="sm" className={ACTION_CLASS} onClick={() => onStartNewCycle(trainer)}>
              <RestartCircle size={16} weight="BoldDuotone" />
              {t('trainer.fsrs.actions.newCycle')}
            </Button>
          )
        : <ExamLauncher trainerId={trainer.id} questionType={trainer.questionType} mode={ETrainerMode.FSRS} labeled />;
    }
    // A running job (queued, creating, generating, grading or stopping) has no button. Its text is the Status column's text.
    if (hasActiveTrainerJob(trainer)) {
      return <span role="status" className="text-sm text-muted-foreground">{getTrainerJobText(view, tJob)}</span>;
    }
    // A graded result the learner has not opened yet comes first. Start exam is in the ... menu.
    if (isResultUnseen && previewUrl !== null) {
      return (
        <Button size="sm" className={ACTION_CLASS} onClick={() => router.push(previewUrl)}>
          <Eye size={16} weight="BoldDuotone" />
          {t('trainer.regrade.preview')}
        </Button>
      );
    }
    // These question types are built at once with no AI job, so the exam can start now. Keep Retry grading reachable.
    if (hasNoAiJob(trainer.questionType) && view.kind !== 'grading-failed') {
      return <ExamLauncher trainerId={trainer.id} questionType={trainer.questionType} labeled />;
    }
    switch (view.kind) {
      case 'generation-failed':
        return (
          <Button variant="outline" size="sm" className={ACTION_CLASS} disabled={isStarting} onClick={() => void start()}>
            <Refresh size={16} weight="BoldDuotone" />
            {t('trainer.job.retry')}
          </Button>
        );
      case 'grading-failed':
        return <TrainerRegradeButton trainer={trainer} showBadge={false} />;
      case 'ready':
        return <ExamLauncher trainerId={trainer.id} questionType={trainer.questionType} activeJobId={jobId} labeled />;
      default:
        return (
          <Button variant="secondary" size="sm" className={ACTION_CLASS} disabled={isStarting} onClick={() => void start()}>
            <DocumentAdd size={16} weight="BoldDuotone" />
            {t('trainer.actions.createTest')}
          </Button>
        );
    }
  };

  return (
    // Card: flex-row-reverse puts the menu (second child) on the left and the main button (first child) on the right.
    <div className={layout === 'card' ? 'flex w-full flex-row-reverse items-center justify-between gap-2' : 'flex items-center justify-end gap-2'}>
      {renderPrimary()}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className={MENU_TRIGGER_CLASS} aria-label={t('trainer.actions.moreAria', { name: trainer.name })}>
            <MenuDots size={16} weight="BoldDuotone" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {isResultUnseen && (
            <DropdownMenuItem disabled={isLocked || isStarting} onSelect={() => void start()}>
              <PlayCircle size={16} weight="BoldDuotone" className="text-muted-foreground" />
              {t('trainer.launcher.startExam')}
            </DropdownMenuItem>
          )}
          {previewUrl && !isResultUnseen && (
            <DropdownMenuItem disabled={isLocked} onSelect={() => router.push(previewUrl)}>
              <Eye size={16} weight="BoldDuotone" className="text-muted-foreground" />
              {t('trainer.regrade.preview')}
            </DropdownMenuItem>
          )}
          {isFsrs && (
            <DropdownMenuItem asChild>
              <Link href={`/vocab-trainer/${trainer.id}/stats`}>
                <Chart size={16} weight="BoldDuotone" className="text-muted-foreground" />
                {t('trainer.actions.viewStats')}
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem disabled={isLocked} onSelect={() => onEdit(trainer)}>
            <Pen size={16} weight="BoldDuotone" className="text-muted-foreground" />
            {t('trainer.actions.edit')}
          </DropdownMenuItem>
          {canCancel && (
            <DropdownMenuItem disabled={isCancelling} onSelect={() => void handleCancel()}>
              <CloseCircle size={16} weight="BoldDuotone" className="text-muted-foreground" />
              {isCancelling ? t('trainer.job.stopping') : t('trainer.job.cancel')}
            </DropdownMenuItem>
          )}
          {isEnded && (
            <DropdownMenuItem onSelect={() => onEdit(trainer)}>
              <CalendarMark size={16} weight="BoldDuotone" className="text-muted-foreground" />
              {t('trainer.fsrs.actions.extend')}
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={isLocked} className="text-destructive focus:text-destructive" onSelect={() => setIsDeleteOpen(true)}>
            <TrashBin2 size={16} weight="BoldDuotone" className="text-destructive" />
            {t('shared.delete')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('shared.confirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('shared.deleteDescription', { name: t('trainer.bulk.name') })}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('shared.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isDeleting}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
            >
              {t('shared.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TrainerRowActions;
