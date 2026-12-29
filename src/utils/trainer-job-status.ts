import type { TTrainerQueue, TVocabTrainer } from '@/types/vocab-trainer';
import { EQuestionType, ETrainerMode } from '@/enum/vocab-trainer';

/** What the trainer row shows for its AI job. `idle` means: show the normal pass or fail badge. */
export type TTrainerJobView
  = | { kind: 'idle' }
    | { kind: 'queued'; estimateSeconds: number | null }
    | { kind: 'stopping' }
    | { kind: 'creating' }
    | { kind: 'generating'; percent: number }
    | { kind: 'grading'; percent: number | null }
    | { kind: 'grading-failed' }
    | { kind: 'generation-failed' }
    | { kind: 'ready' }
    | { kind: 'graded' };

export type TTrainerJobSource = Pick<TVocabTrainer, 'mode' | 'gradingStatus' | 'queue' | 'hasUsableQuestions'>
  & Partial<Pick<TVocabTrainer, 'questionType' | 'status'>>;

/** How often the trainer list reloads while a job is active. */
export const TRAINER_JOB_POLL_INTERVAL_MS = 5000;

const SECONDS_PER_MINUTE = 60;

/** Minutes for the estimate, rounded up. Never shows 0: a job that is almost done still reads "about 1 min". */
export const formatEstimateMinutes = (estimateSeconds: number): number =>
  Math.max(1, Math.ceil(estimateSeconds / SECONDS_PER_MINUTE));

/** Percent of batches done. Null until the server reports progress past the first batch, so no percent is faked. */
const getPercent = (progress: TTrainerQueue['progress']): number | null => {
  if (!progress || progress.total <= 0 || progress.done <= 0) {
    return null;
  }
  return Math.min(100, Math.floor((progress.done * 100) / progress.total));
};

/** Maps a trainer row to the job state it shows. Spaced repetition trainers never have an AI job. */
export const getTrainerJobView = (trainer: TTrainerJobSource): TTrainerJobView => {
  if (trainer.mode === ETrainerMode.FSRS) {
    return { kind: 'idle' };
  }

  const queue = trainer.queue ?? null;
  const state = queue?.state;
  const isGrading = trainer.gradingStatus === 'grading';

  // A running job that was cancelled. It has no progress, and the row offers no action until the worker stops.
  if (state === 'stopping') {
    return { kind: 'stopping' };
  }
  if (state === 'queued') {
    return { kind: 'queued', estimateSeconds: queue?.estimateSeconds ?? null };
  }
  if (state === 'running') {
    const percent = getPercent(queue?.progress);
    if (isGrading) {
      // Only a running grading job has batch progress. Audio grading reports none, so it stays null.
      return { kind: 'grading', percent };
    }
    return percent === null ? { kind: 'creating' } : { kind: 'generating', percent };
  }
  if (isGrading) {
    return { kind: 'grading', percent: null };
  }
  if (trainer.gradingStatus === 'grading_failed') {
    return { kind: 'grading-failed' };
  }
  if (state === 'failed') {
    return { kind: 'generation-failed' };
  }
  // Saved questions the learner can take now. Checked before 'graded', so a graded trainer with usable questions shows Start exam.
  if (trainer.hasUsableQuestions) {
    return { kind: 'ready' };
  }
  if (trainer.gradingStatus === 'graded') {
    return { kind: 'graded' };
  }
  if (state === 'completed') {
    return { kind: 'ready' };
  }
  // A flip card builds its questions when the exam starts, with no AI job. It is ready until it has a pass result.
  if (trainer.questionType === EQuestionType.FLIP_CARD && trainer.status === 'PENDING') {
    return { kind: 'ready' };
  }
  return { kind: 'idle' };
};

/** Question types the server builds at once, with no AI job. Their exam can start right away. */
const NO_AI_JOB_QUESTION_TYPES: ReadonlySet<EQuestionType> = new Set([EQuestionType.FLIP_CARD, EQuestionType.FILL_IN_THE_BLANK]);

export const hasNoAiJob = (questionType: EQuestionType): boolean => NO_AI_JOB_QUESTION_TYPES.has(questionType);

/** True while a job is queued, stopping, running or grading, so the list should reload until it ends. */
export const hasActiveTrainerJob = (trainer: TTrainerJobSource): boolean => {
  const { kind } = getTrainerJobView(trainer);
  return kind === 'queued' || kind === 'stopping' || kind === 'creating' || kind === 'generating' || kind === 'grading';
};

/** True while Edit is off: the AI job is queued, creating, generating or stopping. The backend also refuses a question type change then (409). */
export const isTrainerEditLocked = (trainer: TTrainerJobSource): boolean => {
  const { kind } = getTrainerJobView(trainer);
  return kind === 'queued' || kind === 'stopping' || kind === 'creating' || kind === 'generating';
};

/** Backend text for a 409 while the exam's job is stopping. Keep in step with the backend message. */
export const EXAM_STOPPING_MESSAGE = 'This exam is being stopped. Please wait a moment and try again.';

/** True when a failed exam request only means the job is still stopping. Shown as a message, not as an error. */
export const isExamStoppingError = (error: unknown): boolean =>
  error instanceof Error && error.message === EXAM_STOPPING_MESSAGE;
