import { z } from 'zod';

export const GRADING_REASON_MAX_LENGTH = 500;

/** The admin's reason for a flag. Blank or too long is rejected here and again by the backend. Messages are translation keys. */
export const flagGradingFormSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'validation.gradingReasonRequired')
    .max(GRADING_REASON_MAX_LENGTH, 'validation.gradingReasonTooLong'),
});
