import type { TTrainerQueue } from '@/types/vocab-trainer';
import { describe, expect, it } from 'vitest';
import { EQuestionType, ETrainerMode } from '@/enum/vocab-trainer';
import { EXAM_STOPPING_MESSAGE, formatEstimateMinutes, getTrainerJobView, hasActiveTrainerJob, isExamStoppingError, isTrainerEditLocked } from './trainer-job-status';

describe('flip card state', () => {
  it('is ready, not idle, while it has no pass result yet', () => {
    expect(getTrainerJobView({ mode: ETrainerMode.CLASSIC, gradingStatus: null, queue: null, hasUsableQuestions: false, questionType: EQuestionType.FLIP_CARD, status: 'PENDING' }))
      .toEqual({ kind: 'ready' });
  });
});

describe('stopping job', () => {
  it('shows Stopping with no progress for a cancelled running job', () => {
    expect(getTrainerJobView({ mode: ETrainerMode.CLASSIC, gradingStatus: null, queue: { state: 'stopping', estimateSeconds: null, progress: { done: 2, total: 4 } } as TTrainerQueue }))
      .toEqual({ kind: 'stopping' });
  });

  it('keeps the list polling while a job is stopping', () => {
    expect(hasActiveTrainerJob({ mode: ETrainerMode.CLASSIC, gradingStatus: null, queue: { state: 'stopping' } as TTrainerQueue })).toBe(true);
  });

  it('recognises the backend 409 text for an exam that is still stopping', () => {
    expect(isExamStoppingError(new Error(EXAM_STOPPING_MESSAGE))).toBe(true);
    expect(isExamStoppingError(new Error('Something else went wrong'))).toBe(false);
    expect(isExamStoppingError('This exam is being stopped. Please wait a moment and try again.')).toBe(false);
  });
});

const classic = (queue: TTrainerQueue | null, gradingStatus: 'grading' | 'graded' | 'grading_failed' | null = null) => ({
  mode: ETrainerMode.CLASSIC,
  gradingStatus,
  queue,
});

describe('getTrainerJobView', () => {
  it('shows nothing for a spaced repetition trainer, which has no AI job', () => {
    expect(getTrainerJobView({ mode: ETrainerMode.FSRS, gradingStatus: null, queue: { state: 'running' } })).toEqual({ kind: 'idle' });
  });

  it('shows an estimate for a queued job and no estimate when the server sends none', () => {
    expect(getTrainerJobView(classic({ state: 'queued', estimateSeconds: 150 }))).toEqual({ kind: 'queued', estimateSeconds: 150 });
    expect(getTrainerJobView(classic({ state: 'queued' }))).toEqual({ kind: 'queued', estimateSeconds: null });
  });

  it('shows Creating before the first batch, and no percent is faked without progress', () => {
    expect(getTrainerJobView(classic({ state: 'running' }))).toEqual({ kind: 'creating' });
    expect(getTrainerJobView(classic({ state: 'running', progress: { done: 0, total: 4 } }))).toEqual({ kind: 'creating' });
  });

  it('shows the percent from the server done and total', () => {
    expect(getTrainerJobView(classic({ state: 'running', progress: { done: 2, total: 4 } }))).toEqual({ kind: 'generating', percent: 50 });
    expect(getTrainerJobView(classic({ state: 'running', progress: { done: 1, total: 3 } }))).toEqual({ kind: 'generating', percent: 33 });
  });

  it('shows Grading while a grading job runs, even if the queue says completed', () => {
    expect(getTrainerJobView(classic({ state: 'running' }, 'grading'))).toEqual({ kind: 'grading', percent: null });
    expect(getTrainerJobView(classic({ state: 'completed' }, 'grading'))).toEqual({ kind: 'grading', percent: null });
  });

  it('shows the grading percent from batch progress, like generation', () => {
    expect(getTrainerJobView(classic({ state: 'running', progress: { done: 1, total: 4 } }, 'grading'))).toEqual({ kind: 'grading', percent: 25 });
  });

  it('shows no grading percent once the job is no longer running, even with stale progress', () => {
    expect(getTrainerJobView(classic({ state: 'completed', progress: { done: 4, total: 4 } }, 'grading'))).toEqual({ kind: 'grading', percent: null });
  });

  it('shows Grading failed for a failed grading, not a generation failure', () => {
    expect(getTrainerJobView(classic({ state: 'failed' }, 'grading_failed'))).toEqual({ kind: 'grading-failed' });
  });

  it('shows Failed when the last generation failed', () => {
    expect(getTrainerJobView(classic({ state: 'failed' }))).toEqual({ kind: 'generation-failed' });
  });

  it('shows View results when grading is saved, and Ready when questions are ready to take', () => {
    expect(getTrainerJobView(classic({ state: 'completed' }, 'graded'))).toEqual({ kind: 'graded' });
    expect(getTrainerJobView(classic({ state: 'completed' }))).toEqual({ kind: 'ready' });
  });

  it('shows Ready for a graded trainer whose saved questions are usable, so the learner can take it again', () => {
    expect(getTrainerJobView({ ...classic(null, 'graded'), hasUsableQuestions: true })).toEqual({ kind: 'ready' });
  });

  it('shows Ready for saved questions the backend marks usable, even with no queue', () => {
    expect(getTrainerJobView({ ...classic(null), hasUsableQuestions: true })).toEqual({ kind: 'ready' });
  });

  it('shows the normal badge when the saved questions were submitted since, with no queue', () => {
    expect(getTrainerJobView({ ...classic(null), hasUsableQuestions: false })).toEqual({ kind: 'idle' });
  });

  it('returns to the normal badge after a cancel or when the job is unknown', () => {
    expect(getTrainerJobView(classic({ state: 'cancelled' }))).toEqual({ kind: 'idle' });
    expect(getTrainerJobView(classic({ state: 'unknown' }))).toEqual({ kind: 'idle' });
    expect(getTrainerJobView(classic(null))).toEqual({ kind: 'idle' });
  });
});

describe('formatEstimateMinutes', () => {
  it('rounds up and never shows less than 1 minute', () => {
    expect(formatEstimateMinutes(0)).toBe(1);
    expect(formatEstimateMinutes(60)).toBe(1);
    expect(formatEstimateMinutes(61)).toBe(2);
    expect(formatEstimateMinutes(150)).toBe(3);
  });
});

describe('hasActiveTrainerJob', () => {
  it('is true only while a job is queued or running', () => {
    expect(hasActiveTrainerJob(classic({ state: 'queued' }))).toBe(true);
    expect(hasActiveTrainerJob(classic({ state: 'running', progress: { done: 1, total: 2 } }))).toBe(true);
    expect(hasActiveTrainerJob(classic({ state: 'completed' }, 'grading'))).toBe(true);
    expect(hasActiveTrainerJob(classic({ state: 'failed' }))).toBe(false);
    expect(hasActiveTrainerJob(classic({ state: 'completed' }))).toBe(false);
    expect(hasActiveTrainerJob(classic(null))).toBe(false);
  });
});

describe('isTrainerEditLocked', () => {
  it('locks Edit while the job is queued, creating, generating or stopping', () => {
    expect(isTrainerEditLocked(classic({ state: 'queued' }))).toBe(true);
    expect(isTrainerEditLocked(classic({ state: 'running', progress: null }))).toBe(true);
    expect(isTrainerEditLocked(classic({ state: 'running', progress: { done: 1, total: 2 } }))).toBe(true);
    expect(isTrainerEditLocked(classic({ state: 'stopping' }))).toBe(true);
  });

  it('keeps Edit on when no job is active', () => {
    expect(isTrainerEditLocked(classic({ state: 'completed' }))).toBe(false);
    expect(isTrainerEditLocked(classic({ state: 'failed' }))).toBe(false);
    expect(isTrainerEditLocked(classic(null))).toBe(false);
  });
});
