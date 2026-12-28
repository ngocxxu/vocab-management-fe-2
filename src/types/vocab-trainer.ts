import type React from 'react';
import type { ResponseAPI, TLanguage, TOption } from '.';
import type { EFsrsDirection, EFsrsRating, EFsrsState, EQuestionType, ETrainerMode, EVocabTrainerType } from '../enum/vocab-trainer';
import type { TSrsDefaults } from './srs-settings';
import type { TVocab } from './vocab-list';
import type { TVocabSelectionFolderArray } from './vocab-selection';

export type TVocabTrainer = {
  id: string;
  name: string;
  status: string;
  questionType: EQuestionType;
  reminderTime: number;
  countTime: number;
  setCountTime: number;
  reminderDisabled: boolean;
  /** Passes earned so far (Classic). */
  reminderRepeat: number;
  reminderLastRemind: string;
  /** Classic: days from one attempt to the next reminder (X), 2 to 30. */
  reminderSpacingDays: number;
  /** Classic: Passes that complete the trainer (T), 3 to 20. Cannot go below `reminderRepeat`. */
  reminderMaxRepeat: number;
  /** Classic: the user must answer whether to keep reminders on (the fail streak reached the prompt limit). */
  reminderPromptPending: boolean;
  /** Classic: counted failed attempts in a row that ask the reminder question. Set by the backend. */
  reminderFailStreakForPrompt: number;
  userId: string;
  vocabAssignments: TVocabAssignment[];
  results: TWordResults[];
  questionAnswers: TQuestion[];
  mode: ETrainerMode;
  fsrsDesiredRetention: number;
  fsrsMaximumInterval: number;
  /** Max new words per day; null = unlimited. */
  fsrsNewPerDay: number | null;
  fsrsDirections: EFsrsDirection[];
  /** End of the cycle; null = no end. */
  fsrsEndsAt: string | null;
  /** Only on the response of create/update: words that got no card because they have no translation yet. */
  fsrsSkippedVocabIds?: string[];
  /** Only on the response of a create that was split: ids of every trainer made from the pick, in order. */
  splitTrainerIds?: string[];
  /** Time of the latest AI-graded submit; null when there is none. Set by the backend on list and detail reads. */
  lastSubmittedAt?: string | null;
  /** True for a submitted Classic test: its words cannot change, and word removal is disabled. Set by the backend on list and detail reads. */
  wordsLocked?: boolean;
  /** Grading state of the latest AI-graded submit. Only `grading_failed` can be regraded. */
  gradingStatus?: TGradingStatus | null;
  /** Regrades the latest submit has used (0 to 2). */
  regradeCount?: number;
  /** True once the learner has opened the graded result of the latest submit. Stored on the backend, so every device agrees. */
  isResultSeen?: boolean;
  /** Latest AI job of this trainer (generation or grading). Set by the backend on list reads; null or absent when there is none. */
  queue?: TTrainerQueue | null;
  /** True when the saved questions can be taken now: they exist and no submit came after them. Set by the backend on list and detail reads. */
  hasUsableQuestions?: boolean;
  updatedAt: string;
  createdAt: string;
};

export type TGradingStatus = 'grading' | 'graded' | 'grading_failed';

export type TTrainerQueueState = 'queued' | 'running' | 'stopping' | 'completed' | 'failed' | 'cancelled' | 'unknown';

/** Job state shown in the trainer row. Only the fields the backend feature doc names, plus `jobId` for cancel. */
export type TTrainerQueue = {
  state: TTrainerQueueState;
  /** Seconds until the job is likely to start or finish. An estimate, never a promise. */
  estimateSeconds?: number | null;
  /** Batches done out of total. The row shows a percent only when this is present. */
  progress?: { done: number; total: number } | null;
  /** Needed by the cancel route. Not in the feature doc yet: the cancel button stays hidden without it. */
  jobId?: string | null;
};

/** Response of the regrade route: the trainer, and the id of the regrade job to wait for. */
export type TVocabTrainerRegrade = TVocabTrainer & { jobId?: string };

export type TVocabAssignment = {
  id: string;
  vocabTrainerId: string;
  vocabId: string;
  vocab: TVocab;
};

export type TWordResults = {
  id: string;
  vocabTrainerId: string;
  status: string;
  userSelected: string;
  systemSelected: string;
  /**
   * Stored with the result: an explanation (fill-in-blank) or the transcript and report (translation audio).
   * Fill-in-blank also stores `content`, the question text. It is null (or missing) on rows graded before it was stored.
   */
  data?: { explanation?: string; transcript?: string; markdownReport?: string; content?: string | null } | null;
  /** When the backend wrote the result (the grading time). */
  createdAt?: string;
};

export type TQuestion = {
  id?: string;
  content: string;
  options?: TOption[];
  type: EVocabTrainerType | 'textSource' | 'textTarget';
  /** Not returned by the server for MULTIPLE_CHOICE and FILL_IN_BLANK_CHOICE. The correct answer comes back as systemSelected in the result. */
  correctAnswer?: string;
};

export type TFormInputsVocabTrainer = {
  name: string;
  wordTestSelects: TWordTestSelect[];
  setCountTime: number;
};

/** The server ignores systemSelected when it scores, so the client sends only userSelected. */
export type TWordTestSelect = { systemSelected?: string; userSelected: string };

/** Typed fill-in-blank only: the backend still requires systemAnswer and grades against it. */
export type TWordTestInput = { userAnswer: string; systemAnswer: string; content?: string };

export type TFormTestVocabTrainer = {
  id: string;
  questionType: EQuestionType;
  countTime: number;
  wordTestSelects: TWordTestSelect[];
};

export type TFormTestVocabTrainerFillInBlank = {
  questionType: EQuestionType;
  countTime: number;
  wordTestInputs: TWordTestInput[];
};

export type TFormTestVocabTrainerUnion
  = | TFormTestVocabTrainer
    | TFormTestVocabTrainerFillInBlank
    | TFormTestVocabTrainerTranslationAudio;

export type TExamResult = {
  status: string;
  userSelected: string;
  systemSelected: string;
  data?: {
    explanation?: string;
  };
};

export type TExamSubmitResponse = {
  status: string;
  results: TExamResult[];
};

/** A Vietnamese phrase in one dialogue line that matches a target word. start and end are character offsets in that line. */
export type TDialogueMark = {
  turnIndex: number;
  start: number;
  end: number;
  word: string;
};

export type TQuestionAPI = {
  name: string;
  setCountTime: number;
  questionAnswers: TQuestion[];
  questionType: EQuestionType;
  jobId?: string;
  /** Translation Audio only: English words to recall, from the trainer's vocab. Optional until the server sends it. */
  sourceWords?: string[];
  /** Translation Audio only: Hints underlines. Optional until the server sends it. */
  dialogueMarks?: TDialogueMark[];
  /** Translation Audio only: language of the answers, e.g. "en". */
  sourceLanguageCode?: string | null;
  /** Translation Audio only: language of the dialogue, e.g. "vi". */
  targetLanguageCode?: string | null;
};

export type TExamGenerationProgress = {
  jobId: string;
  status: 'generating' | 'completed' | 'failed';
  data?: {
    questions?: TQuestion[];
    error?: string;
  };
  timestamp: string;
};

/** Answer of `GET /vocab-trainers/:id/exam/jobs/:jobId`: where a generation or grading job stands. */
export type TExamJobStatusResponse = {
  jobId: string;
  /** `stopping`: the job was cancelled but is still queued or running. Keep waiting until it ends. */
  status: 'evaluating' | 'generating' | 'stopping' | 'completed' | 'failed' | 'unknown';
  /** The payload the `completed` socket event carries (results, questions, transcript...). */
  data?: Record<string, unknown>;
  error?: string;
};

export type TCreateVocabTrainer = {
  name: string;
  status: string;
  questionType: EQuestionType;
  reminderTime: number;
  countTime: number;
  setCountTime: number;
  reminderDisabled: boolean;
  reminderRepeat: number;
  reminderLastRemind: string;
  vocabAssignmentIds: string[];
  /** Classic only. The backend refuses them on an FSRS trainer. */
  reminderSpacingDays?: number;
  /** Classic only. The backend refuses them on an FSRS trainer. */
  reminderMaxRepeat?: number;
  /** Fixed after creation. Without it the trainer is Classic. */
  mode?: ETrainerMode;
  fsrsDesiredRetention?: number;
  fsrsMaximumInterval?: number;
  fsrsNewPerDay?: number | null;
  /** Fixed after creation. */
  fsrsDirections?: EFsrsDirection[];
  fsrsEndsAt?: string | null;
};

/**
 * What a trainer update sends. Status, Passes and the last-remind time are not here: the backend ignores them on update,
 * and only an exam changes them.
 */
export type TUpdateVocabTrainer = Partial<Omit<TCreateVocabTrainer, 'status' | 'reminderRepeat' | 'reminderLastRemind'>>;

/** Result of reloading a trainer. `gone` means the backend removed it: a completed trainer is deleted. */
export type TTrainerReload = { kind: 'found'; trainer: TVocabTrainer } | { kind: 'gone' };

/** Starts a new cycle from an FSRS trainer: the words, directions and settings are copied by the backend. */
export type TCloneVocabTrainer = {
  name: string;
  /** End of the new cycle (ISO date); null or missing = no end. */
  endsAt?: string | null;
};

/** What can change on an FSRS trainer after creation; mode and directions are fixed. Only the fields that are sent change. */
export type TUpdateFsrsSettings = {
  desiredRetention?: number;
  maximumInterval?: number;
  newPerDay?: number | null;
  endsAt?: string | null;
};

export type TFlipCardQuestion = {
  frontText: string[];
  backText: string[];
  frontLanguageCode: string;
  backLanguageCode: string;
};

export type TFlipCardResult = {
  cardIndex: number;
  frontText: string[];
  backText: string[];
  frontLanguageCode: string;
  backLanguageCode: string;
  assessment: 'known' | 'unknown';
  timeSpent: number; // seconds spent on this card
};

export type TFlipCardExamData = {
  trainerId: string;
  trainerName: string;
  questions: TFlipCardQuestion[];
  results: TFlipCardResult[];
  totalTimeElapsed: number;
  completedAt: string;
};

export type TTranslationAudioDialogue = {
  speaker: string;
  text: string;
};

export type TFormTestVocabTrainerTranslationAudio = {
  questionType: EQuestionType;
  fileId: string;
  targetStyle?: 'formal' | 'informal';
  targetAudience?: string;
  countTime: number;
};

export type TAudioEvaluationProgress = {
  jobId: string;
  status: 'evaluating' | 'completed' | 'failed';
  data?: {
    transcript?: string;
    markdownReport?: string;
    error?: string;
  };
  timestamp: string;
};

export type TFillInBlankEvaluationProgress = {
  jobId: string;
  status: 'evaluating' | 'completed' | 'failed';
  data?: {
    results?: TExamResult[];
    error?: string;
  };
  timestamp: string;
};

export type ExamState = 'taking' | 'submitting' | 'completed' | 'error';
export type TranslationAudioExamState = 'taking' | 'recording' | 'uploading' | 'submitting' | 'evaluating' | 'completed' | 'error';

export type FlipCardProps = {
  question: TFlipCardQuestion;
  isFlipped: boolean;
  onFlip: () => void;
  onPlayAudio?: () => void;
};

export type FlipCardExamProps = {
  trainerId: string;
  examData: TQuestionAPI | TFlipCardExamData;
};

export type FlipCardResultsProps = {
  trainerId: string;
  examData: TFlipCardExamData;
  onBackToTrainers: () => void;
};

export type VocabExamProps = {
  trainerId: string;
  examData: TQuestionAPI;
  /** Retry on the results: the page clears the saved questions and waits for the new job. Without it, no Retry button. */
  onRetry?: () => void;
};

export type QuestionCardProps = {
  question: TQuestion;
  selectedAnswer: string | null;
  onAnswerSelect: (answer: string) => void;
};

export type MarkdownReportProps = {
  markdown: string;
};

export type TranslationAudioResultsProps = {
  trainerId: string;
  transcript?: string;
  markdownReport?: string;
  /** Only known while the result comes from this session's job. Stored results do not keep it. */
  timeElapsed?: number;
  onBackToTrainers: () => void;
};

export type TranslationAudioExamProps = {
  trainerId: string;
  examData: TQuestionAPI;
};

/** Where the one continuous recording is: nothing yet, recording, paused, or saved and ready to submit. */
export type TRecorderPhase = 'idle' | 'recording' | 'paused' | 'recorded';

export type AudioRecorderProps = {
  onRecordingComplete: (audioBlob: Blob) => void;
  onReset: () => void;
  /** Tells the page the phase and the recorded seconds, so the header can show the same state. */
  onPhaseChange?: (phase: TRecorderPhase, seconds: number) => void;
  /** Shown after a recording is saved, at the end of the controls (the submit button). */
  submitButton?: React.ReactNode;
};

export type DialogueDisplayProps = {
  dialogue: TTranslationAudioDialogue[];
  /** Hints underlines. Empty when the server sends none. */
  marks?: TDialogueMark[];
  /** When true, the marked phrases get the underline. */
  hintsOn?: boolean;
  /** Name of the answer language in the UI locale, e.g. "English". */
  answerLanguageName: string;
};

export type FillInBlankCardProps = {
  question: TQuestion;
  selectedAnswer: string | null;
  onAnswerSelect: (answer: string) => void;
  handleKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
};

export type FillInBlankExamProps = {
  trainerId: string;
  examData: TQuestionAPI;
};

export type VocabExamHeaderProps = {
  trainerName: string;
  currentQuestion: number;
  totalQuestions: number;
  timeRemaining: number;
  level?: string;
};

/** A question as the results view reads it. `content` is null when no question text was stored for it (fill-in-blank rows graded before #17). */
export type TExamResultsQuestion = Pick<TQuestion, 'id' | 'correctAnswer'> & { content: string | null };

export type ExamResultsProps = {
  trainerId: string;
  results: TExamSubmitResponse;
  questions: TExamResultsQuestion[];
  selectedAnswers: Map<number, string>;
  /** Seconds the exam took. Null when it is not known (a saved result): the duration shows a dash. */
  timeElapsed: number | null;
  onBackToTrainers: () => void;
  jobId?: string;
  completedAt?: string | Date;
  onRetryExam?: () => void;
  onExportPdf?: () => void;
  scoreDelta?: string;
  durationFasterText?: string;
  questionType?: EQuestionType;
};

export type VocabTrainerFormData = {
  name: string;
  mode: ETrainerMode;
  questionType: EQuestionType;
  setCountTime: number;
  reminderDisabled: boolean;
  vocabAssignmentIds: string[];
  /** Classic: days between reminders (X). */
  reminderSpacingDays: number;
  /** Classic: max passes (T). */
  reminderMaxRepeat: number;
  fsrsDirections: EFsrsDirection[];
  fsrsDesiredRetention: number;
  fsrsMaximumInterval: number;
  /** null = unlimited. */
  fsrsNewPerDay: number | null;
  /** `YYYY-MM-DD`, empty = no deadline. */
  fsrsEndsAt: string;
};

export type AddVocabTrainerDialogProps = {
  formData: VocabTrainerFormData;
  onSubmit: () => Promise<void>;
  onReset: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  editMode?: boolean;
  editingItem?: TVocabTrainer | null;
  initialLanguagesData?: ResponseAPI<TLanguage[]>;
  cachedLanguageFolders?: TVocabSelectionFolderArray;
  onLanguageFoldersLoaded?: (folders: TVocabSelectionFolderArray) => void;
  userRole?: string;
  /** What a new spaced repetition trainer starts from. */
  srsDefaults?: TSrsDefaults;
  /** Passes the trainer being edited already has. Max passes cannot go below it. 0 for a new trainer. */
  earnedPasses?: number;
};

export type QuickFilter = 'all' | 'recent' | 'difficult' | 'unstarted';

export type VocabSelectionFormProps = {
  selectedIds: string[];
  selectedVocabById?: Record<string, TVocab>;
  initialLanguagesData?: ResponseAPI<TLanguage[]>;
  open?: boolean;
  cachedLanguageFolders?: TVocabSelectionFolderArray;
  onLanguageFoldersLoaded?: (folders: TVocabSelectionFolderArray) => void;
  editMode?: boolean;
  /** Most words the test may hold. Shown as n/limit in edit mode. */
  wordLimit?: number;
  /** True for a submitted Classic test: its words cannot change, so the picker is read-only. */
  locked?: boolean;
};

export type VocabSelectionScopeProps = {
  sourceLanguageCode: string;
  targetLanguageCode: string;
  languages: TLanguage[];
  onScopeChange: (sourceLanguageCode: string, targetLanguageCode: string) => void;
  outOfScopeCount: number;
  onRemoveOutOfScope: () => void;
};

export type VocabSelectionFiltersProps = {
  globalFilter: string;
  onGlobalFilterChange: (value: string) => void;
  languageFolderId: string;
  onLanguageFolderChange: (value: string) => void;
  languageFolders: TVocabSelectionFolderArray;
  quickFilter: QuickFilter;
  onQuickFilterChange: (id: QuickFilter) => void;
  randomCount: number;
  onRandomCountChange: (count: number) => void;
  /** How many words are in the current scope. Undefined while unknown: then the count is not capped. */
  maxRandomCount?: number;
  onRandomize: () => void;
  isRandomizeDisabled: boolean;
};

export type VocabTrainerLayoutProps = {
  initialData?: ResponseAPI<TVocabTrainer[]>;
  initialLanguagesData?: ResponseAPI<TLanguage[]>;
  currentUser?: import('@/types/auth').TUser | null;
  loadError?: string;
};

export type VocabTrainerHeaderProps = {
  totalCount: number;
  onAddTrainer: () => void;
  /** True while the user's defaults load: a trainer must not be created before they are known. */
  isCreateDisabled?: boolean;
  statusOptions: Array<{ value: string; label: string }>;
  selectedStatuses: string[];
  onStatusFilterChange: (statuses: string[]) => void;
  questionTypeOptions: Array<{ value: string; label: string }>;
  selectedQuestionTypes: string[];
  onQuestionTypeFilterChange: (questionTypes: string[]) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
};

export type VocabTrainerContentProps = {
  initialData?: ResponseAPI<TVocabTrainer[]>;
  initialLanguagesData?: ResponseAPI<TLanguage[]>;
  currentUser?: import('@/types/auth').TUser | null;
  loadError?: string;
};

export type ExamLauncherProps = {
  trainerId: string;
  questionType: EQuestionType;
  /** A spaced repetition trainer opens its review session instead of an exam. */
  mode?: ETrainerMode;
  /** Extra classes for the launcher button, merged after the default size. */
  className?: string;
  /** True while the trainer has a queued, creating, generating or grading job. The button is off then. */
  busy?: boolean;
  /** Id of the job the list already shows. A start that re-attaches to it says so instead of "started". */
  activeJobId?: string | null;
  /** Show the text on the button (desktop row). Default is the icon-only play button. */
  labeled?: boolean;
};

export type VocabTrainerListProps = {
  initialData?: ResponseAPI<TVocabTrainer[]>;
  initialLanguagesData?: ResponseAPI<TLanguage[]>;
  currentUser?: import('@/types/auth').TUser | null;
  loadError?: string;
};

export type TFsrsPreviewButton = {
  /** When the card comes back if this button is pressed. */
  due: string;
  scheduledDays: number;
};

/** One card of a review session. `direction` decides which side is the question. */
export type TFsrsQueueItem = {
  cardId: string;
  vocabId: string;
  direction: EFsrsDirection;
  state: EFsrsState;
  isNew: boolean;
  frontText: string[];
  /** Every answer accepted for a typed answer. */
  acceptedAnswers: string[];
  frontLanguageCode: string;
  backLanguageCode: string;
  preview: Record<EFsrsRating, TFsrsPreviewButton>;
};

/** A fixed session list plus the counts around it. An ended trainer has no items. */
export type TFsrsReviewQueue = {
  ended: boolean;
  items: TFsrsQueueItem[];
  overdue: number;
  dueToday: number;
  newAvailable: number;
  pendingAfterThisSession: number;
};

export type TFsrsQueueParams = {
  /** Cards in the session (1-100, default 20). */
  limit?: number;
  /** Also include cards due within this many days after today (0-365). */
  ahead?: number;
};

export type TFsrsReviewSummary = {
  overdue: number;
  dueToday: number;
  newAvailable: number;
  mastered: number;
  leech: number;
  ended: boolean;
  endsAt: string | null;
  estimatedDaysToClearBacklog: number;
};

export type TFsrsAnswerDiffSegment = { type: 'same' | 'missing' | 'extra'; text: string };

/** Result of comparing a typed answer; nothing is recorded. */
export type TFsrsAnswerCheck = {
  correctAnswers: string[];
  diff: TFsrsAnswerDiffSegment[];
  suggestedRating: EFsrsRating.AGAIN | EFsrsRating.HARD | EFsrsRating.GOOD;
};

export type TFsrsAnswerInput = {
  cardId: string;
  /** Generated for each answer: sending the same one again does not schedule twice. */
  answerId: string;
  rating: EFsrsRating;
  questionType: EQuestionType.FLIP_CARD | EQuestionType.FILL_IN_THE_BLANK;
  /** Time from showing the card to rating it, in ms. */
  durationMs?: number;
};

export type TFsrsAnswerResult = {
  cardId: string;
  rating: EFsrsRating;
  state: EFsrsState;
  due: string;
  stability: number;
  difficulty: number;
  scheduledDays: number;
  isDuplicate: boolean;
};

/** Recording an answer on a trainer whose cycle is over is an expected outcome, not an error. */
export type TFsrsAnswerOutcome
  = | { ended: false; result: TFsrsAnswerResult }
    | { ended: true };

type TFsrsStabilityBucket = { label: string; count: number };

type TFsrsDirectionStats = {
  direction: EFsrsDirection;
  cards: number;
  new: number;
  review: number;
  mastered: number;
  leeches: number;
};

type TFsrsLeechCard = {
  cardId: string;
  vocabId: string;
  direction: EFsrsDirection;
  textSource: string;
  lapses: number;
};

/** Statistics of one FSRS trainer, apart from the Classic mastery score. */
export type TFsrsReviewStats = {
  ended: boolean;
  cardsByState: { new: number; review: number };
  mastered: number;
  leeches: number;
  byDirection: TFsrsDirectionStats[];
  /** Cards due on each of the next 30 days (overdue cards count on the first one). Empty once the cycle has ended. */
  forecast: Array<{ date: string; count: number }>;
  /** Share of the reviews of known cards that were not Again; `value` is null without any review. */
  trueRetention: { value: number | null; reviews: number; windowDays: number };
  stabilityBuckets: TFsrsStabilityBucket[];
  leechCards: TFsrsLeechCard[];
};

/** A card that was rated in this session. */
export type TFsrsReviewResult = {
  item: TFsrsQueueItem;
  rating: EFsrsRating;
};
