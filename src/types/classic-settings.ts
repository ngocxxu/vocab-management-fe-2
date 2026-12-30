import type { EFillInBlankDirection } from '@/enum/classic-settings';

/** The Classic test settings of the current user. Saved as a whole. */
export type TClassicSettings = {
  fillInBlankDirection: EFillInBlankDirection;
};
