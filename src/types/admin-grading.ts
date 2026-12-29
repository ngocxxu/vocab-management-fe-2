/** The grading state of a learner's latest fill-in-the-blank submit, as an admin sees it. Dates arrive as ISO strings. */
export type TAdminGradingState = {
  trainerId: string;
  submittedAt: string;
  /** 'grading' | 'graded' | 'grading_failed' */
  gradingStatus: string;
  flaggedAt: string | null;
  flagReason: string | null;
  flaggedByUserId: string | null;
  adminRegradedAt: string | null;
  jobId?: string;
};
