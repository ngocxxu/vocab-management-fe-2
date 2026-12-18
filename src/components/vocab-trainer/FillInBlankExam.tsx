'use client';

import { PAGE_CONTAINER_CLASS } from '@/components/shared/page-layout';
import type {
  ExamState,
  FillInBlankExamProps,
  TFormTestVocabTrainerFillInBlank,
  TWordTestInput,
} from '@/types/vocab-trainer';
import {
  AltArrowLeft,
  AltArrowRight,
  CheckCircle,
  RefreshCircle,
} from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { submitExam } from '@/actions/vocab-trainers';
import { ExamErrorState } from '@/shared/ui/shared';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Kbd, KbdGroup } from '@/shared/ui/kbd';
import { logger } from '@/libs/Logger';
import { markExamCooldownNow } from '@/utils/exam-cooldown';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip';
import ExamMobileExitBar from './ExamMobileExitBar';
import FillInBlankCard from './FillInBlankCard';
import VocabExamHeader from './VocabExamHeader';

const MAX_QUESTION_CONTENT_LENGTH = 500;

const FillInBlankExam: React.FC<FillInBlankExamProps> = ({ trainerId, examData }) => {
  const t = useTranslations();
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Map<number, string>>(() => new Map());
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

  const handleAnswerSelect = useCallback((answer: string) => {
    setSelectedAnswers((prev) => {
      const newMap = new Map(prev);
      newMap.set(currentQuestionIndex, answer);
      return newMap;
    });
  }, [currentQuestionIndex]);

  const handleNext = useCallback(() => {
    setCurrentQuestionIndex(prev => Math.min(prev + 1, totalQuestions - 1));
  }, [totalQuestions]);

  const handlePrevious = useCallback(() => {
    setCurrentQuestionIndex(prev => Math.max(prev - 1, 0));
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
          systemAnswer: question.correctAnswer,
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
        markExamCooldownNow();
        router.push(`/vocab-trainer/${trainerId}/exam/fill-in-blank/result`);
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

  const answeredCount = Array.from({ length: totalQuestions }, (_, i) => selectedAnswers.get(i)?.trim() || '').filter(a => a.length > 0).length;

  return (
    <div className="min-h-screen bg-background">
      <ExamMobileExitBar hasProgress={answeredCount > 0} />
      <div className={`${PAGE_CONTAINER_CLASS} space-y-5 sm:space-y-8`}>
        <VocabExamHeader
          trainerName={examData.name || t('trainer.fillInSubmit.untitled')}
          currentQuestion={currentQuestionIndex + 1}
          totalQuestions={totalQuestions}
          timeRemaining={timeRemaining}
        />

        <FillInBlankCard
          question={currentQuestion}
          questionNumber={currentQuestionIndex + 1}
          selectedAnswer={selectedAnswers.get(currentQuestionIndex) || null}
          onAnswerSelect={handleAnswerSelect}
          handleKeyDown={handleKeyDown}
        />

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={isFirstQuestion}
                className="w-full border-border bg-secondary text-foreground hover:bg-secondary/80 sm:w-auto"
              >
                <AltArrowLeft size={20} weight="BoldDuotone" className="mr-2" />
                {t('trainer.exam.previous')}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" align="center">
              <KbdGroup>
                <Kbd>Ctrl</Kbd>
                <Kbd>↵</Kbd>
              </KbdGroup>
            </TooltipContent>
          </Tooltip>

          <div className="text-center">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t('trainer.exam.answered')}
            </p>
            <p className="text-2xl font-bold text-foreground">
              {answeredCount}
              {' '}
              /
              {' '}
              {totalQuestions}
            </p>
          </div>

          {isLastQuestion
            ? (
                <Button
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 sm:w-auto"
                >
                  <CheckCircle size={20} weight="BoldDuotone" className="mr-2" />
                  {t('trainer.exam.submit')}
                </Button>
              )
            : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      onClick={handleNext}
                      className="w-full border-border bg-secondary text-foreground hover:bg-secondary/80 sm:w-auto"
                    >
                      {t('trainer.exam.next')}
                      <AltArrowRight size={20} weight="BoldDuotone" className="ml-2" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" align="center">
                    <KbdGroup>
                      <Kbd>↵</Kbd>
                    </KbdGroup>
                  </TooltipContent>
                </Tooltip>
              )}
        </div>
      </div>
    </div>
  );
};

export default FillInBlankExam;
