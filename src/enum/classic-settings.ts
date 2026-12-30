/** How the fill-in-the-blank questions of a Classic test are asked. Same values as the backend. */
export enum EFillInBlankDirection {
  SOURCE_TO_TARGET = 'SOURCE_TO_TARGET',
  TARGET_TO_SOURCE = 'TARGET_TO_SOURCE',
  /** Each question picks a direction at random. */
  MIXED = 'MIXED',
}
