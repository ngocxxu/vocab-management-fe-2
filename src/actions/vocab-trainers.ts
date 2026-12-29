'use server';

import type {
  TCloneVocabTrainer,
  TCreateVocabTrainer,
  TExamJobStatusResponse,
  TFormTestVocabTrainerUnion,
  TFsrsAnswerCheck,
  TFsrsAnswerInput,
  TFsrsAnswerOutcome,
  TFsrsQueueParams,
  TFsrsReviewQueue,
  TFsrsReviewSummary,
  TQuestionAPI,
  TTrainerReload,
  TUpdateFsrsSettings,
  TUpdateVocabTrainer,
  TVocabTrainer,
  TVocabTrainerRegrade,
} from '@/types/vocab-trainer';
import { revalidatePath } from 'next/cache';
import { BackendRequestError, isBackendNotFound } from '@/utils/backend-request-error';
import { vocabTrainerApi } from '@/utils/server-api';
import { toActionError } from './utils';

export async function createVocabTrainer(trainerData: TCreateVocabTrainer) {
  if (!trainerData || typeof trainerData !== 'object') {
    throw new Error('Trainer data is required');
  }
  if (!trainerData.name || !trainerData.questionType) {
    throw new Error('Trainer name and question type are required');
  }

  try {
    const result = await vocabTrainerApi.create(trainerData);
    revalidatePath('/vocab-trainer');
    return result;
  } catch (error) {
    throw await toActionError(error, 'createVocabTrainer');
  }
}

export async function updateVocabTrainer(id: string, trainerData: TUpdateVocabTrainer) {
  if (!id || typeof id !== 'string') {
    throw new Error('Trainer ID is required');
  }
  if (!trainerData || typeof trainerData !== 'object') {
    throw new Error('Trainer data is required');
  }

  try {
    const result = await vocabTrainerApi.update(id, trainerData);
    revalidatePath('/vocab-trainer');
    return result;
  } catch (error) {
    throw await toActionError(error, 'updateVocabTrainer');
  }
}

/**
 * Reloads a trainer after its AI job. A 404 is not an error here: the backend deletes a trainer when its cycle
 * completes, so `gone` means the goal was met.
 */
export async function reloadVocabTrainer(id: string): Promise<TTrainerReload> {
  assertTrainerId(id);

  try {
    return { kind: 'found', trainer: await vocabTrainerApi.getById(id) };
  } catch (error) {
    if (isBackendNotFound(error)) {
      return { kind: 'gone' };
    }
    throw await toActionError(error, 'reloadVocabTrainer');
  }
}

/** Regrades the latest submit whose grading failed. Returns the trainer and the id of the regrade job to wait for. */
export async function regradeVocabTrainerExam(id: string): Promise<TVocabTrainerRegrade> {
  assertTrainerId(id);

  try {
    const result = await vocabTrainerApi.regradeExam(id);
    revalidatePath('/vocab-trainer');
    return result;
  } catch (error) {
    throw await toActionError(error, 'regradeVocabTrainerExam');
  }
}

/** Marks the graded result as seen. The server keeps the first mark, so calling this again changes nothing. */
export async function markVocabTrainerResultSeen(id: string): Promise<void> {
  assertTrainerId(id);

  try {
    await vocabTrainerApi.markResultSeen(id);
    revalidatePath('/vocab-trainer');
  } catch (error) {
    throw await toActionError(error, 'markVocabTrainerResultSeen');
  }
}

/** Answers the reminder question.`true` keeps reminders on and resets the fail streak; `false` turns them off. */
export async function answerReminderPrompt(id: string, continueReminders: boolean): Promise<TVocabTrainer> {
  assertTrainerId(id);
  if (typeof continueReminders !== 'boolean') {
    throw new TypeError('The answer must be true or false');
  }

  try {
    const result = await vocabTrainerApi.answerReminderPrompt(id, continueReminders);
    revalidatePath('/vocab-trainer');
    return result;
  } catch (error) {
    throw await toActionError(error, 'answerReminderPrompt');
  }
}

export async function deleteVocabTrainer(id: string): Promise<void> {
  if (!id || typeof id !== 'string') {
    throw new Error('Trainer ID is required');
  }

  try {
    await vocabTrainerApi.delete(id);
    revalidatePath('/vocab-trainer');
  } catch (error) {
    throw await toActionError(error, 'deleteVocabTrainer');
  }
}

export async function deleteVocabTrainersBulk(ids: string[]): Promise<{ success: boolean }> {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new Error('IDs array is required and must not be empty');
  }

  try {
    await vocabTrainerApi.deleteBulk(ids);
    revalidatePath('/vocab-trainer');
    return { success: true };
  } catch (error) {
    throw await toActionError(error, 'deleteVocabTrainers');
  }
}

export async function getExam(id: string): Promise<TQuestionAPI> {
  if (!id || typeof id !== 'string') {
    throw new Error('Trainer ID is required');
  }

  try {
    const result = await vocabTrainerApi.getExam(id);
    return result as TQuestionAPI;
  } catch (error) {
    throw await toActionError(error, 'fetchExam');
  }
}

export async function submitExam(id: string, examData: TFormTestVocabTrainerUnion) {
  if (!id || typeof id !== 'string') {
    throw new Error('Trainer ID is required');
  }
  if (!examData || typeof examData !== 'object') {
    throw new Error('Exam data is required');
  }

  try {
    const result = await vocabTrainerApi.submitExam(id, examData);
    revalidatePath('/vocab-trainer');
    return result;
  } catch (error) {
    throw await toActionError(error, 'submitExam');
  }
}

/** Where an exam generation or grading job stands. Lets a page recover when the socket event never reached it. */
export async function getExamJobStatus(id: string, jobId: string): Promise<TExamJobStatusResponse> {
  assertTrainerId(id);
  if (!jobId || typeof jobId !== 'string') {
    throw new Error('Job ID is required');
  }

  try {
    return await vocabTrainerApi.getExamJobStatus(id, jobId);
  } catch (error) {
    throw await toActionError(error, 'getExamJobStatus');
  }
}

/**
 * Cancels a queued or running job of the trainer. A running job is only flagged: it is not over until the
 * list shows no active job, so the row stays "stopping" until then.
 */
export async function cancelExamJob(id: string, jobId: string): Promise<{ outcome: 'running' | 'queued' | 'unknown' }> {
  assertTrainerId(id);
  if (!jobId || typeof jobId !== 'string') {
    throw new Error('Job ID is required');
  }

  try {
    const result = await vocabTrainerApi.cancelExamJob(id, jobId);
    revalidatePath('/vocab-trainer');
    return result;
  } catch (error) {
    throw await toActionError(error, 'cancelExamJob');
  }
}

const HTTP_CONFLICT = 409;

function assertTrainerId(id: string) {
  if (!id || typeof id !== 'string') {
    throw new Error('Trainer ID is required');
  }
}

/** Starts a new cycle: a new FSRS trainer with the same words, directions and settings. The original is not changed. */
export async function cloneVocabTrainer(id: string, data: TCloneVocabTrainer): Promise<TVocabTrainer> {
  assertTrainerId(id);
  if (!data || typeof data.name !== 'string' || data.name.trim() === '') {
    throw new Error('A name for the new cycle is required');
  }

  try {
    const result = await vocabTrainerApi.clone(id, data);
    revalidatePath('/vocab-trainer');
    return result;
  } catch (error) {
    throw await toActionError(error, 'startANewCycle');
  }
}

/**
 * Removes one word from a trainer; the word itself stays. For an FSRS trainer its cards go and its review history is kept.
 */
export async function removeVocabFromTrainer(trainerId: string, vocabId: string): Promise<TVocabTrainer> {
  assertTrainerId(trainerId);
  if (!vocabId || typeof vocabId !== 'string') {
    throw new Error('Vocab ID is required');
  }

  try {
    const result = await vocabTrainerApi.removeVocab(trainerId, vocabId);
    revalidatePath('/vocab-trainer');
    revalidatePath('/vocab-list');
    return result;
  } catch (error) {
    throw await toActionError(error, 'removeTheWordFromTheTrainer');
  }
}

/** Changes the settings of an FSRS trainer. Mode and directions cannot change after creation. */
export async function updateFsrsSettings(id: string, settings: TUpdateFsrsSettings): Promise<TVocabTrainer> {
  assertTrainerId(id);
  if (!settings || typeof settings !== 'object') {
    throw new Error('Settings are required');
  }

  try {
    const result = await vocabTrainerApi.updateFsrsSettings(id, settings);
    revalidatePath('/vocab-trainer');
    return result;
  } catch (error) {
    throw await toActionError(error, 'updateSpacedRepetitionSettings');
  }
}

/** The fixed list of cards for one review session. An ended trainer comes back empty with `ended: true`. */
export async function getReviewQueue(id: string, params?: TFsrsQueueParams): Promise<TFsrsReviewQueue> {
  assertTrainerId(id);

  try {
    return await vocabTrainerApi.getReviewQueue(id, params);
  } catch (error) {
    throw await toActionError(error, 'loadTheReviewSession');
  }
}

export async function getReviewSummary(id: string): Promise<TFsrsReviewSummary> {
  assertTrainerId(id);

  try {
    return await vocabTrainerApi.getReviewSummary(id);
  } catch (error) {
    throw await toActionError(error, 'loadTheReviewSummary');
  }
}

/** Compares a typed answer with the accepted ones and suggests a rating. Nothing is recorded. */
export async function checkReviewAnswer(id: string, cardId: string, answer: string): Promise<TFsrsAnswerCheck> {
  assertTrainerId(id);
  if (!cardId || typeof cardId !== 'string') {
    throw new Error('Card ID is required');
  }
  if (typeof answer !== 'string') {
    throw new TypeError('Answer is required');
  }

  try {
    return await vocabTrainerApi.checkReviewAnswer(id, cardId, answer);
  } catch (error) {
    throw await toActionError(error, 'checkTheAnswer');
  }
}

/**
 * Records the rating of one card. Sending the same `answerId` again does not schedule twice.
 * A trainer whose cycle is over answers 409: that comes back as `{ ended: true }` so the UI can show it, not as an error.
 */
export async function submitReviewAnswer(id: string, answer: TFsrsAnswerInput): Promise<TFsrsAnswerOutcome> {
  assertTrainerId(id);
  if (!answer || typeof answer !== 'object' || !answer.cardId || !answer.answerId) {
    throw new Error('Card ID and answer ID are required');
  }

  try {
    const result = await vocabTrainerApi.submitReviewAnswer(id, answer);
    revalidatePath('/vocab-trainer');
    return { ended: false, result };
  } catch (error) {
    if (error instanceof BackendRequestError && error.statusCode === HTTP_CONFLICT && isCycleEnded(error.body)) {
      revalidatePath('/vocab-trainer');
      return { ended: true };
    }
    throw await toActionError(error, 'saveTheAnswer');
  }
}

function isCycleEnded(body: unknown): boolean {
  if (!body || typeof body !== 'object' || !('message' in body)) {
    return false;
  }
  const { message } = body;
  return Array.isArray(message) ? message.includes('CycleEnded') : message === 'CycleEnded';
}
