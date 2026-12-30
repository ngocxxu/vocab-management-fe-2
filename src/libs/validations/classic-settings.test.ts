import { describe, expect, it } from 'vitest';
import { EFillInBlankDirection } from '@/enum/classic-settings';
import { classicSettingsFormSchema } from './classic-settings';

describe('classicSettingsFormSchema', () => {
  it('accepts each of the three directions', () => {
    for (const direction of Object.values(EFillInBlankDirection)) {
      expect(classicSettingsFormSchema.safeParse({ fillInBlankDirection: direction }).success).toBe(true);
    }
  });

  it('rejects a direction the backend does not know', () => {
    expect(classicSettingsFormSchema.safeParse({ fillInBlankDirection: 'RANDOM' }).success).toBe(false);
  });
});
