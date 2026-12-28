import type { TTrainerJobView } from '@/utils/trainer-job-status';
import { formatEstimateMinutes } from '@/utils/trainer-job-status';

/** Message keys under `trainer.job` that describe a job state. */
export type TTrainerJobTextKey
  = | 'queued'
    | 'queuedNoEstimate'
    | 'stopping'
    | 'creating'
    | 'generating'
    | 'grading'
    | 'gradingPercent'
    | 'gradingFailed'
    | 'failed'
    | 'ready';

/** The `trainer.job` translator from next-intl, narrowed to the keys above. */
export type TTrainerJobTranslate = (key: TTrainerJobTextKey, values?: Record<string, number>) => string;

/**
 * The one text for a job state. The Status column and the row's main button both read it,
 * so the two places never disagree. Empty when no job is active.
 */
export const getTrainerJobText = (view: TTrainerJobView, t: TTrainerJobTranslate): string => {
  switch (view.kind) {
    case 'queued':
      return view.estimateSeconds === null
        ? t('queuedNoEstimate')
        : t('queued', { minutes: formatEstimateMinutes(view.estimateSeconds) });
    case 'stopping':
      return t('stopping');
    case 'creating':
      return t('creating');
    case 'generating':
      return t('generating', { percent: view.percent });
    case 'grading':
      return view.percent === null ? t('grading') : t('gradingPercent', { percent: view.percent });
    case 'grading-failed':
      return t('gradingFailed');
    case 'generation-failed':
      return t('failed');
    case 'ready':
      return t('ready');
    case 'idle':
    case 'graded':
      return '';
  }
};
