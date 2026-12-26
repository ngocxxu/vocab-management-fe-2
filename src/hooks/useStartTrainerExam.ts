'use client';

import type { EQuestionType } from '@/enum/vocab-trainer';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { getExam } from '@/actions';
import { getExamUrl } from '@/constants/vocab-trainer';
import { logger } from '@/libs/Logger';
import { saveExamCache } from '@/utils/exam-cache';
import { isExamStoppingError } from '@/utils/trainer-job-status';

/**
 * Start button of a trainer row. If the questions exist, opens the exam. If not, the server starts the
 * generation job and the user stays on the list, which shows the job in the Status column.
 */
export const useStartTrainerExam = (trainerId: string, questionType: EQuestionType, activeJobId: string | null = null) => {
  const t = useTranslations('trainer.job');
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);

  const start = useCallback(async () => {
    setIsStarting(true);
    try {
      const data = await getExam(trainerId);
      if (data.questionAnswers?.length > 0) {
        saveExamCache(trainerId, data);
        router.push(getExamUrl(trainerId, questionType));
        return;
      }
      // The server re-attaches to the job that already runs for this trainer, so it returns that job's id.
      const isSameJob = Boolean(data.jobId) && data.jobId === activeJobId;
      toast.info(isSameJob ? t('alreadyRunning') : t('started'));
      router.refresh();
    } catch (error) {
      // Not a failure: the job is still stopping. Ask the user to wait, and keep the list fresh.
      if (isExamStoppingError(error)) {
        toast.info(t('stoppingWait'));
        router.refresh();
        return;
      }
      logger.error('Start exam failed', { error, trainerId });
      toast.error(t('startFailed'));
    } finally {
      setIsStarting(false);
    }
  }, [trainerId, questionType, activeJobId, router, t]);

  return { start, isStarting };
};
