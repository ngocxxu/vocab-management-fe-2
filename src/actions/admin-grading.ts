'use server';

import type { TAdminGradingState } from '@/types/admin-grading';
import { revalidatePath } from 'next/cache';
import { flagGradingFormSchema } from '@/libs/validations/admin-grading';
import { adminApi } from '@/utils/server-api';
import { requireAdmin } from './auth';
import { toActionError, translateError } from './utils';

const GRADING_PATH = '/admin/grading';

/** The grading state of a learner's latest fill-in-the-blank submit. Admin only. */
export async function getAdminGradingState(userId: string, trainerId: string): Promise<TAdminGradingState> {
  await requireAdmin();
  try {
    return await adminApi.grading.get(userId, trainerId);
  } catch (error) {
    throw await toActionError(error, 'loadGradingState');
  }
}

/** Marks a graded submit as wrong, with the admin's reason. */
export async function flagAdminGrading(userId: string, trainerId: string, reason: string): Promise<TAdminGradingState> {
  await requireAdmin();
  const parsed = flagGradingFormSchema.safeParse({ reason });
  if (!parsed.success) {
    throw new Error(await translateError('adminInvalidInput'));
  }
  try {
    const result = await adminApi.grading.flag(userId, trainerId, parsed.data.reason);
    revalidatePath(GRADING_PATH);
    return result;
  } catch (error) {
    throw await toActionError(error, 'flagGrading');
  }
}

/** Grades the stored answers of a flagged submit again. */
export async function regradeAdminGrading(userId: string, trainerId: string): Promise<TAdminGradingState> {
  await requireAdmin();
  try {
    const result = await adminApi.grading.regrade(userId, trainerId);
    revalidatePath(GRADING_PATH);
    return result;
  } catch (error) {
    throw await toActionError(error, 'regradeGrading');
  }
}
