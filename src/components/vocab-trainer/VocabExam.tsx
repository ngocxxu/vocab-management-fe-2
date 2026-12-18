'use client';

import { EQuestionType } from '@/enum/vocab-trainer';
import { PAGE_CONTAINER_CLASS } from '@/components/shared/page-layout';
import type {
  ExamState,
  TFormTestVocabTrainer,
  TWordTestSelect,
  VocabExamProps,
} from '@/types/vocab-trainer';
import {
  AltArrowLeft,
  AltArrowRight,
  CheckCircle,
} from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { submitExam } from '@/actions/vocab-trainers';
import { ExamErrorState } from '@/shared/ui/shared';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { getExamUrl } from '@/constants/vocab-trainer';
import { markExamCooldownNow } from '@/utils/exam-cooldown';
import { useTrainerAfterJob } from '@/hooks/useTrainerAfterJob';
import ExamMobileExitBar from './ExamMobileExitBar';
import ExamResults from './ExamResults';
import QuestionCard from './QuestionCard';
import ReminderPromptDialog from './ReminderPromptDialog';
import VocabExamHeader from './VocabExamHeader';

const VocabExam: React.FC<VocabExamProps> = ({ trainerId, examData }) => {
  const t = useTranslations('trainer.exam');
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Map<number, string>>(() => new Map());
  const [timeRemaining, setTimeRemaining] = useState(() => examData.setCountTime || 900);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [examState, setExamState] = useState<ExamState>('taking');
  const [examResults, setExamResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const questions = examData.questionAnswers || [];
  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isFirstQuestion = currentQuestionIndex === 0;
  const canSubmit = selectedAnswers.size === totalQuestions;

  const handleAnswerSelect = useCallback((answer: string) => {
    setSelectedAnswers((prev) => {
      const newMap = new Map(prev);
      newMap.set(currentQuestionIndex, answer);
      return newMap;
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
      if ((examData.questionType ?? EQuestionType.MULTIPLE_CHOICE) !== EQuestionType.FLIP_CARD) {
        markExamCooldownNow();
      }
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
          onRetryExam={() => router.push(getExamUrl(trainerId, examData.questionType ?? EQuestionType.MULTIPLE_CHOICE))}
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

  return (
    <div className="min-h-screen bg-background">
      <ExamMobileExitBar hasProgress={selectedAnswers.size > 0} />
      <div className={`${PAGE_CONTAINER_CLASS} space-y-5 sm:space-y-8`}>
        <VocabExamHeader
          trainerName={examData.name || t('untitled')}
          currentQuestion={currentQuestionIndex + 1}
          totalQuestions={totalQuestions}
          timeRemaining={timeRemaining}
        />

        <QuestionCard
          question={currentQuestion}
          questionNumber={currentQuestionIndex + 1}
          selectedAnswer={selectedAnswers.get(currentQuestionIndex) || null}
          onAnswerSelect={handleAnswerSelect}
        />

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={isFirstQuestion}
            className="w-full border-border bg-secondary text-foreground hover:bg-secondary/80 sm:w-auto"
          >
            <AltArrowLeft size={20} weight="BoldDuotone" className="mr-2" />
            {t('previous')}
          </Button>

          <div className="text-center">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t('answered')}
            </p>
            <p className="text-2xl font-bold text-foreground">
              {selectedAnswers.size}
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
                  disabled={!canSubmit || examState === 'submitting'}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 sm:w-auto"
                >
                  <CheckCircle size={20} weight="BoldDuotone" className="mr-2" />
                  {examState === 'submitting' ? t('submitting') : t('submit')}
                </Button>
              )
            : (
                <Button
                  variant="outline"
                  onClick={handleNext}
                  className="w-full border-border bg-secondary text-foreground hover:bg-secondary/80 sm:w-auto"
                >
                  {t('next')}
                  <AltArrowRight size={20} weight="BoldDuotone" className="ml-2" />
                </Button>
              )}
        </div>
      </div>
    </div>
  );
};

export default VocabExam;
