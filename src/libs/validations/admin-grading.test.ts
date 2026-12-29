import { describe, expect, it } from 'vitest';
import { flagGradingFormSchema, GRADING_REASON_MAX_LENGTH } from './admin-grading';

describe('flagGradingFormSchema', () => {
  it('trims the reason', () => {
    expect(flagGradingFormSchema.parse({ reason: '  wrong key  ' }).reason).toBe('wrong key');
  });

  it('rejects a blank reason', () => {
    expect(flagGradingFormSchema.safeParse({ reason: '   ' }).success).toBe(false);
  });

  it('accepts exactly the maximum length and rejects one more character', () => {
    expect(flagGradingFormSchema.safeParse({ reason: 'a'.repeat(GRADING_REASON_MAX_LENGTH) }).success).toBe(true);
    expect(flagGradingFormSchema.safeParse({ reason: 'a'.repeat(GRADING_REASON_MAX_LENGTH + 1) }).success).toBe(false);
  });
});
