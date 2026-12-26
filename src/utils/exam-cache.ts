import type { TQuestionAPI } from '@/types/vocab-trainer';
import { logger } from '@/libs/Logger';

/** Same key that useExamData reads, so the exam page opens with the questions this sets. */
export const getExamCacheKey = (trainerId: string): string => `exam_data_${trainerId}`;

export const saveExamCache = (trainerId: string, data: TQuestionAPI): void => {
  try {
    localStorage.setItem(getExamCacheKey(trainerId), JSON.stringify(data));
  } catch (error) {
    logger.error('Storage save error', { error, trainerId });
  }
};
