'use client';

import { EQuestionType } from '@/enum/vocab-trainer';
import { PAGE_CONTAINER_CLASS } from '@/components/shared/page-layout';
import type {
  ExamState,
  TFormTestVocabTrainer,
  TWordTestSelect,
  VocabExamProps,
} from '@/types/vocab-trainer';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { submitExam } from '@/actions/vocab-trainers';
import { ExamErrorState } from '@/shared/ui/shared';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { useTrainerAfterJob } from '@/hooks/useTrainerAfterJob';
import ExamHeader from './ExamHeader';
import ExamMobileExitBar from './ExamMobileExitBar';
import ExamNavControls from './ExamNavControls';
import ExamQuestionNavigator, { ExamNavigatorDialog, ExamNavigatorSummary } from './ExamQuestionNavigator';
import ExamQuestionPanel from './ExamQuestionPanel';
import ExamResults from './ExamResults';
import QuestionCard from './QuestionCard';
import ReminderPromptDialog from './ReminderPromptDialog';

/** Keyboard shortcuts for the answer options: 1-4 only, so there is one key scheme. */
const OPTION_KEYS = new Map<string, number>([
  ['1', 0],
  ['2', 1],
  ['3', 2],
  ['4', 3],
]);

const AUTO_NEXT_STORAGE_KEY = 'vocab-exam-auto-next';

/** Enter must not hijack typing in a text field. Buttons keep focus, and Enter there moves on (see the keyboard effect). */
const isTextEntry = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

const VocabExam: React.FC<VocabExamProps> = ({ trainerId, examData, onRetry }) => {
  const t = useTranslations('trainer.exam');
  const tQuestion = useTranslations('trainer.question');
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Map<number, string>>(() => new Map());
  const [unsureIndexes, setUnsureIndexes] = useState<Set<number>>(() => new Set());
  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(() => examData.setCountTime || 900);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [examState, setExamState] = useState<ExamState>('taking');
  const [examResults, setExamResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  // Off by default. Read after mount so the server and client render the same first frame.
  const [autoNext, setAutoNext] = useState(false);

  useEffect(() => {
    setAutoNext(window.localStorage.getItem(AUTO_NEXT_STORAGE_KEY) === 'true');
  }, []);

  const questions = examData.questionAnswers || [];
  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isFirstQuestion = currentQuestionIndex === 0;
  const canSubmit = selectedAnswers.size === totalQuestions;
  const answeredIndexes = useMemo(() => new Set(selectedAnswers.keys()), [selectedAnswers]);

  const handleAnswerSelect = useCallback((answer: string) => {
    setSelectedAnswers((prev) => {
      const newMap = new Map(prev);
      newMap.set(currentQuestionIndex, answer);
      return newMap;
    });
    // With Auto-next on, every pick moves to the next question (not the last one), including a re-pick.
    if (autoNext && !isLastQuestion) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  }, [currentQuestionIndex, autoNext, isLastQuestion]);

  const toggleAutoNext = useCallback(() => {
    const next = !autoNext;
    setAutoNext(next);
    window.localStorage.setItem(AUTO_NEXT_STORAGE_KEY, String(next));
  }, [autoNext]);

  const toggleUnsure = useCallback(() => {
    setUnsureIndexes((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestionIndex)) {
        next.delete(currentQuestionIndex);
      } else {
        next.add(currentQuestionIndex);
      }
      return next;
    });
  }, [currentQuestionIndex]);

  const handleNext = () => {
    if (!isLastQuestion) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstQuestion) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleJump = (index: number) => {
    setCurrentQuestionIndex(index);
    setIsNavigatorOpen(false);
  };

  const handleSubmit = useCallback(async () => {
    if (selectedAnswers.size !== totalQuestions) {
      return;
    }

    setExamState('submitting');
    setError(null);

    try {
      const wordTestSelects: TWordTestSelect[] = questions.map((question, index) => {
        const userAnswer = selectedAnswers.get(index) || '';
        return {
          systemSelected: question.correctAnswer,
          userSelected: userAnswer,
        };
      });

      const examSubmissionData: TFormTestVocabTrainer = {
        id: trainerId,
        questionType: examData.questionType || 'MULTIPLE_CHOICE',
        countTime: timeElapsed,
        wordTestSelects,
      };

      const result = await submitExam(trainerId, examSubmissionData);
      setExamResults(result);
      setExamState('completed');
    } catch (err) {
      console.error('Failed to submit exam:', err);
      setError(t('submitFailed'));
      setExamState('error');
    }
  }, [selectedAnswers, totalQuestions, questions, trainerId, examData.questionType, timeElapsed, t]);

  const handleBackToTrainers = () => {
    router.push('/vocab-trainer');
  };

  // Timer effect
  useEffect(() => {
    if (examState !== 'taking') {
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          // Time's up - auto submit
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [examState, handleSubmit]);

  // Keyboard: 1-4 pick an option, Enter goes to the next question (Ctrl/Cmd+Enter to the previous, same as fill-in-blank), F toggles Mark unsure. Off while the navigator dialog is open.
  useEffect(() => {
    if (examState !== 'taking' || isNavigatorOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        const goBack = event.ctrlKey || event.metaKey;
        const canMove = goBack ? !isFirstQuestion : !isLastQuestion;
        if (event.repeat || event.isComposing || isTextEntry(event.target) || !canMove) {
          return;
        }
        // Only when we move: on the last question Enter keeps its normal action, so Submit still works.
        event.preventDefault();
        setCurrentQuestionIndex(prev => (goBack ? prev - 1 : prev + 1));
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === 'f') {
        toggleUnsure();
        return;
      }

      const optionIndex = OPTION_KEYS.get(key);
      const option = optionIndex === undefined ? undefined : currentQuestion?.options?.[optionIndex];
      if (option) {
        handleAnswerSelect(option.value);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [examState, isNavigatorOpen, isFirstQuestion, isLastQuestion, currentQuestion, handleAnswerSelect, toggleUnsure]);

  // After a submit the trainer is reloaded, so a reminder question that is now pending can open over the results.
  // The hook is shared with the AI result pages. A trainer the submit completed is gone: the results stay, no redirect.
  const afterSubmit = useTrainerAfterJob(trainerId, examState === 'completed');

  // Show results if exam is completed
  if (examState === 'completed' && examResults) {
    return (
      <>
        <ExamResults
          trainerId={trainerId}
          results={examResults}
          questions={questions}
          selectedAnswers={selectedAnswers}
          timeElapsed={timeElapsed}
          onBackToTrainers={handleBackToTrainers}
          onRetryExam={onRetry}
          questionType={examData.questionType ?? EQuestionType.MULTIPLE_CHOICE}
        />
        {afterSubmit.isPromptOpen && afterSubmit.trainer && (
          <ReminderPromptDialog
            trainer={afterSubmit.trainer}
            open
            onOpenChange={(open) => {
              if (!open) {
                afterSubmit.dismissPrompt();
              }
            }}
            onAnswered={afterSubmit.onTrainerChange}
          />
        )}
      </>
    );
  }

  // Show error state
  if (examState === 'error') {
    return (
      <ExamErrorState
        error={error}
        onBackToTrainers={handleBackToTrainers}
        fallbackMessage={t('submitErrorFallback')}
      />
    );
  }

  if (!currentQuestion) {
    return (
      <Alert>
        <AlertDescription>
          {t('noQuestions')}
        </AlertDescription>
      </Alert>
    );
  }

  const trainerName = examData.name || t('untitled');
  const navProps = {
    currentIndex: currentQuestionIndex,
    totalCount: totalQuestions,
    answeredCount: selectedAnswers.size,
    isFirst: isFirstQuestion,
    isLast: isLastQuestion,
    onPrevious: handlePrevious,
    onNext: handleNext,
    onOpenNavigator: () => setIsNavigatorOpen(true),
    onSubmit: handleSubmit,
    canSubmit,
    submitting: examState === 'submitting',
    submitLabel: t('submit'),
  };
  const navigatorProps = {
    totalCount: totalQuestions,
    currentIndex: currentQuestionIndex,
    answeredIndexes,
    unsureIndexes,
    onJump: handleJump,
    submit: {
      onSubmit: handleSubmit,
      canSubmit,
      submitting: examState === 'submitting',
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <ExamMobileExitBar
        hasProgress={selectedAnswers.size > 0}
        trainerName={trainerName}
        timeRemaining={timeRemaining}
        autoNext={autoNext}
        onToggleAutoNext={toggleAutoNext}
      />
      <div className={`${PAGE_CONTAINER_CLASS} space-y-5 pb-32 sm:space-y-6 md:pb-10`}>
        <ExamHeader
          trainerName={trainerName}
          currentQuestion={currentQuestionIndex + 1}
          totalQuestions={totalQuestions}
          answeredCount={selectedAnswers.size}
          timeRemaining={timeRemaining}
          autoNext={autoNext}
          onToggleAutoNext={toggleAutoNext}
        />

        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_360px] lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="min-w-0 space-y-5">
            <ExamQuestionPanel
              questionLabel={tQuestion('label', { number: currentQuestionIndex + 1 })}
              isUnsure={unsureIndexes.has(currentQuestionIndex)}
              onToggleUnsure={toggleUnsure}
              footer={<ExamNavControls variant="desktop" {...navProps} />}
            >
              <QuestionCard
                question={currentQuestion}
                selectedAnswer={selectedAnswers.get(currentQuestionIndex) || null}
                onAnswerSelect={handleAnswerSelect}
              />
            </ExamQuestionPanel>

            <ExamNavigatorSummary
              totalCount={totalQuestions}
              answeredCount={selectedAnswers.size}
              unsureCount={unsureIndexes.size}
              onOpen={() => setIsNavigatorOpen(true)}
            />
          </div>

          <aside className="hidden md:sticky md:top-6 md:block">
            <ExamQuestionNavigator {...navigatorProps} />
          </aside>
        </div>
      </div>

      <ExamNavControls variant="mobile" {...navProps} />
      <ExamNavigatorDialog open={isNavigatorOpen} onOpenChange={setIsNavigatorOpen} {...navigatorProps} />
    </div>
  );
};

export default VocabExam;
