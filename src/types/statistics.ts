import type { EQuestionType } from '@/enum/vocab-trainer';
import type { TVocab } from './vocab-list';

export type TMasterySummaryTrends = {
  totalVocabsPercentDelta: number | null;
  averageMasteryDelta: number | null;
  accuracyPercentDelta: number | null;
  needReviewDelta: number | null;
};

export type TMasterySummary = {
  totalVocabs: number;
  totalCorrect: number;
  totalIncorrect: number;
  averageMastery: number;
  lastPracticeAt: string | null;
  criticalCount: number;
  warningCount: number;
  /** Spaced repetition questions due today across the active trainers; not part of the mastery score. */
  fsrsDueToday: number;
  /** Spaced repetition questions the user has mastered. */
  fsrsMastered: number;
  /** Classic trainers with an open exam reminder, once per trainer. Missing on older backends, so read it as 0. */
  classicDueCount?: number;
  /** The one Classic trainer to open, set only when classicDueCount is 1. Missing on older backends, so read it as null. */
  classicDueTrainer?: { trainerId: string; questionType: EQuestionType } | null;
  trends: TMasterySummaryTrends;
};

export type TMasteryBySubject = {
  subjectId: string;
  subjectName: string;
  averageMastery: number;
  vocabCount: number;
};

export type TProgressOverTime = {
  date: string;
  averageMastery: number;
  practiceCount: number;
};

export type TNeedsReviewStatusFilter = 'critical' | 'warning' | 'all';

export type TTopProblematicVocab = {
  vocabId: string;
  vocab: TVocab;
  incorrectCount: number;
  masteryScore: number;
  correctCount: number;
  errorRate: number;
  healthStatus: 'CRITICAL' | 'WARNING';
};

export type TMasteryDistribution = {
  scoreRange: string;
  count: number;
};

export type TProblematicLanguage = {
  sourceLanguageCode: string;
  sourceLanguageName: string | null;
  criticalCount: number;
  warningCount: number;
  total: number;
};

export type TDashboardStatistics = {
  summary?: TMasterySummary;
  subjects?: TMasteryBySubject[];
  problematic?: TTopProblematicVocab[];
  distribution?: TMasteryDistribution[];
  progress?: TProgressOverTime[];
};

/** @deprecated Use TMasterySummary */
export type MasterySummary = TMasterySummary;
/** @deprecated Use TMasteryBySubject */
export type MasteryBySubject = TMasteryBySubject;
/** @deprecated Use TProgressOverTime */
export type ProgressOverTime = TProgressOverTime;
export type TopProblematicVocab = TTopProblematicVocab;
/** @deprecated Use TMasteryDistribution */
export type MasteryDistribution = TMasteryDistribution;
