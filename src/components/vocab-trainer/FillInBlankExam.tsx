'use client';

import { PAGE_CONTAINER_CLASS } from '@/components/shared/page-layout';
import type {
  ExamState,
  FillInBlankExamProps,
  TFormTestVocabTrainerFillInBlank,
  TWordTestInput,
} from '@/types/vocab-trainer';
import { RefreshCircle } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { submitExam } from '@/actions/vocab-trainers';
import { getFillInBlankResultUrl } from '@/constants/vocab-trainer';
import { ExamErrorState } from '@/shared/ui/shared';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Kbd, KbdGroup } from '@/shared/ui/kbd';
import { logger } from '@/libs/Logger';
import { showGradingStartedToast } from '@/utils/trainer-toast';
import ExamHeader from './ExamHeader';
import ExamMobileExitBar from './ExamMobileExitBar';
import ExamNavControls from './ExamNavControls';
import ExamQuestionNavigator, { ExamNavigatorDialog, ExamNavigatorSummary } from './ExamQuestionNavigator';
import ExamQuestionPanel from './ExamQuestionPanel';
import FillInBlankCard from './FillInBlankCard';

const MAX_QUESTION_CONTENT_LENGTH = 500;

const FillInBlankExam: React.FC<FillInBlankExamProps> = ({ trainerId, examData }) => {
  const t = useTranslations();
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Map<number, string>>(() => new Map());
  const [unsureIndexes, setUnsureIndexes] = useState<Set<number>>(() => new Set());
  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(() => examData.setCountTime || 900);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [examState, setExamState] = useState<ExamState>('taking');
  const [error, setError] = useState<string | null>(null);

  const selectedAnswersRef = useRef(selectedAnswers);
  useEffect(() => {
    selectedAnswersRef.current = selectedAnswers;
  }, [selectedAnswers]);

  const questions = useMemo(() => examData.questionAnswers || [], [examData.questionAnswers]);
  const questionType = useMemo(() => examData.questionType || 'FILL_IN_THE_BLANK', [examData.questionType]);
  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isFirstQuestion = currentQuestionIndex === 0;
  const canSubmit = Array.from({ length: totalQuestions }, (_, i) => selectedAnswers.get(i)?.trim() || '').every(answer => answer.length > 0);
  const answeredIndexes = useMemo(
    () => new Set(
      Array.from(selectedAnswers.entries())
        .filter(([, answer]) => answer.trim().length > 0)
        .map(([index]) => index),
    ),
    [selectedAnswers],
  );
  const answeredCount = answeredIndexes.size;

  const handleAnswerSelect = useCallback((answer: string) => {
    setSelectedAnswers((prev) => {
      const newMap = new Map(prev);
      newMap.set(currentQuestionIndex, answer);
      return newMap;
    });
  }, [currentQuestionIndex]);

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

  const handleNext = useCallback(() => {
    setCurrentQuestionIndex(prev => Math.min(prev + 1, totalQuestions - 1));
  }, [totalQuestions]);

  const handlePrevious = useCallback(() => {
    setCurrentQuestionIndex(prev => Math.max(prev - 1, 0));
  }, []);

  const handleJump = useCallback((index: number) => {
    setCurrentQuestionIndex(index);
    setIsNavigatorOpen(false);
  }, []);

  const handleSubmit = useCallback(async () => {
    const currentAnswers = selectedAnswersRef.current;
    const allAnswered = Array.from({ length: totalQuestions }, (_, i) => currentAnswers.get(i)?.trim() || '').every(answer => answer.length > 0);
    if (!allAnswered) {
      return;
    }

    setExamState('submitting');
    setError(null);

    try {
      const wordTestInputs: TWordTestInput[] = questions.map((question, index) => {
        const userAnswer = currentAnswers.get(index)?.trim() || '';
        return {
          userAnswer,
          // Typed fill-in-blank is graded against this value, so the backend must still return correctAnswer here.
          systemAnswer: question.correctAnswer ?? '',
          content: question.content.trim().slice(0, MAX_QUESTION_CONTENT_LENGTH),
        };
      });

      const examSubmissionData: TFormTestVocabTrainerFillInBlank = {
        questionType,
        countTime: timeElapsed,
        wordTestInputs,
      };

      const result = await submitExam(trainerId, examSubmissionData);

      if (result && typeof result === 'object' && 'error' in result) {
        const errorMessage = result.error as string;
        setError(errorMessage || t('trainer.fillInSubmit.failed'));
        setExamState('error');
        return;
      }

      let jobId: string | null = null;

      if (result && typeof result === 'object') {
        if ('jobId' in result && result.jobId) {
          jobId = result.jobId as string;
        } else if ('data' in result && result.data && typeof result.data === 'object' && 'jobId' in result.data) {
          jobId = result.data.jobId as string;
        } else if ('result' in result && result.result && typeof result.result === 'object' && 'jobId' in result.result) {
          jobId = result.result.jobId as string;
        }
      }

      if (jobId) {
        // Only the job pointer. The result, the question text and the answers come from the backend by trainer id.
        const resultData = { jobId, timeElapsed };
        const storageKey = `fill_in_blank_result_${trainerId}`;
        localStorage.setItem(storageKey, JSON.stringify(resultData));
        // Grading runs in the background. The result page waits for it, and the learner can leave at any time.
        // One toast on submit. The server clears the seen flag on a new submit, so nothing is cleared here.
        showGradingStartedToast(t('trainer.toast.submitted'));
        // Stay on the result page: it shows the grading state and a Leave button, then the result when it is ready.
        router.push(getFillInBlankResultUrl(trainerId));
      } else {
        logger.error('Response does not contain jobId:', { result, trainerId });
        setError(t('trainer.fillInSubmit.noJobId'));
        setExamState('error');
      }
    } catch (err: unknown) {
      logger.error('Failed to submit exam:', { error: err, trainerId });

      let errorMessage = t('trainer.fillInSubmit.failed');

      if (err && typeof err === 'object' && 'response' in err) {
        const apiError = err as { response?: { data?: unknown } };
        const responseData = apiError.response?.data;
        if (responseData && typeof responseData === 'object' && 'error' in responseData) {
          errorMessage = String(responseData.error);
        } else if (typeof responseData === 'string') {
          errorMessage = responseData;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      setExamState('error');
    }
  }, [totalQuestions, questions, questionType, timeElapsed, trainerId, router, t]);

  const handleBackToTrainers = () => {
    router.push('/vocab-trainer');
  };

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') {
      return;
    }

    if (event.nativeEvent.isComposing || event.repeat) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (event.ctrlKey || event.metaKey) {
      handlePrevious();
      return;
    }

    handleNext();
  }, [handleNext, handlePrevious]);

  useEffect(() => {
    if (examState !== 'taking') {
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [examState, handleSubmit]);

  if (examState === 'submitting') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="space-y-6 text-center">
          <RefreshCircle size={64} weight="BoldDuotone" className="mx-auto animate-spin text-primary" />
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">
              {t('trainer.fillInSubmit.title')}
            </h2>
            <p className="text-muted-foreground">
              {t('trainer.fillInSubmit.body')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (examState === 'error') {
    return (
      <ExamErrorState
        error={error}
        onBackToTrainers={handleBackToTrainers}
        fallbackMessage={t('trainer.exam.submitErrorFallback')}
      />
    );
  }

  if (!currentQuestion) {
    return (
      <Alert>
        <AlertDescription>
          {t('trainer.exam.noQuestions')}
        </AlertDescription>
      </Alert>
    );
  }

  const trainerName = examData.name || t('trainer.fillInSubmit.untitled');
  const navProps = {
    currentIndex: currentQuestionIndex,
    totalCount: totalQuestions,
    answeredCount,
    isFirst: isFirstQuestion,
    isLast: isLastQuestion,
    onPrevious: handlePrevious,
    onNext: handleNext,
    onOpenNavigator: () => setIsNavigatorOpen(true),
    onSubmit: handleSubmit,
    canSubmit,
    submitLabel: `${t('trainer.exam.submit')} (${answeredCount} / ${totalQuestions})`,
    previousHint: (
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>↵</Kbd>
      </KbdGroup>
    ),
    nextHint: (
      <KbdGroup>
        <Kbd>↵</Kbd>
      </KbdGroup>
    ),
  };
  const navigatorProps = {
    totalCount: totalQuestions,
    currentIndex: currentQuestionIndex,
    answeredIndexes,
    unsureIndexes,
    onJump: handleJump,
  };

  return (
    <div className="min-h-screen bg-background">
      <ExamMobileExitBar
        hasProgress={answeredCount > 0}
        trainerName={trainerName}
        timeRemaining={timeRemaining}
      />
      <div className={`${PAGE_CONTAINER_CLASS} space-y-5 pb-32 sm:space-y-6 md:pb-10`}>
        <ExamHeader
          trainerName={trainerName}
          currentQuestion={currentQuestionIndex + 1}
          totalQuestions={totalQuestions}
          answeredCount={answeredCount}
          timeRemaining={timeRemaining}
        />

        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_360px] lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="min-w-0 space-y-5">
            <ExamQuestionPanel
              questionLabel={t('trainer.fillIn.question', { number: currentQuestionIndex + 1 })}
              isUnsure={unsureIndexes.has(currentQuestionIndex)}
              onToggleUnsure={toggleUnsure}
              footer={<ExamNavControls variant="desktop" {...navProps} />}
            >
              <FillInBlankCard
                question={currentQuestion}
                selectedAnswer={selectedAnswers.get(currentQuestionIndex) || null}
                onAnswerSelect={handleAnswerSelect}
                handleKeyDown={handleKeyDown}
              />
            </ExamQuestionPanel>

            <ExamNavigatorSummary
              totalCount={totalQuestions}
              answeredCount={answeredCount}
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

export default FillInBlankExam;
