import { z } from 'zod';
import { EFillInBlankDirection } from '@/enum/classic-settings';

export const classicSettingsFormSchema = z.object({
  direction: z.enum(EFillInBlankDirection),
});
