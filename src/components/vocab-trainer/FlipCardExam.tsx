'use client';

import { PAGE_CONTAINER_CLASS } from '@/components/shared/page-layout';
import type {
  ExamState,
  FlipCardExamProps,
  TFlipCardExamData,
  TFlipCardQuestion,
  TFlipCardResult,
  TQuestionAPI,
} from '@/types/vocab-trainer';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSpeechSynthesis } from 'react-speech-kit';
import { ExamErrorState } from '@/shared/ui/shared';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { selectVoiceByCode } from '@/utils/textToSpeech';
import ExamHeader from './ExamHeader';
import ExamMobileExitBar from './ExamMobileExitBar';
import ExamNavControls from './ExamNavControls';
import ExamQuestionNavigator, { ExamNavigatorDialog, ExamNavigatorSummary } from './ExamQuestionNavigator';
import ExamQuestionPanel from './ExamQuestionPanel';
import FlipCard from './FlipCard';
import FlipCardResults from './FlipCardResults';

const isTQuestionAPI = (data: TQuestionAPI | TFlipCardExamData): data is TQuestionAPI => {
  return 'questionAnswers' in data;
};

const FlipCardExam: React.FC<FlipCardExamProps> = ({ trainerId, examData }) => {
  const t = useTranslations('trainer.exam');
  const tFlip = useTranslations('trainer.flip');
  const tQuestion = useTranslations('trainer.question');
  const router = useRouter();
  const { speak, cancel, voices } = useSpeechSynthesis();
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [revealedIndexes, setRevealedIndexes] = useState<Set<number>>(() => new Set());
  const [unsureIndexes, setUnsureIndexes] = useState<Set<number>>(() => new Set());
  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);

  const questions: TFlipCardQuestion[] = useMemo(() => {
    if (isTQuestionAPI(examData)) {
      return (examData.questionAnswers || []) as unknown as TFlipCardQuestion[];
    }
    return examData.questions || [];
  }, [examData]);

  const [assessments, setAssessments] = useState<Map<number, 'known' | 'unknown'>>(() => {
    const map = new Map<number, 'known' | 'unknown'>();
    questions.forEach((_: TFlipCardQuestion, index: number) => {
      map.set(index, 'known');
    });
    return map;
  });
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [cardStartTime, setCardStartTime] = useState(Date.now());
  const [examState, setExamState] = useState<ExamState>('taking');
  const [examResults, setExamResults] = useState<TFlipCardExamData | null>(null);
  const [error] = useState<string | null>(null);
  const currentQuestion = questions[currentCardIndex];
  const totalCards = questions.length;
  const timeRemaining = isTQuestionAPI(examData) && examData.setCountTime
    ? Math.max(0, examData.setCountTime - timeElapsed)
    : 0;
  const trainerName = isTQuestionAPI(examData) ? examData.name : examData.trainerName;
  const isLastCard = currentCardIndex === totalCards - 1;
  const isFirstCard = currentCardIndex === 0;

  const handlePlayAudio = useCallback(() => {
    if (!currentQuestion) {
      return;
    }

    const textToSpeak = isFlipped
      ? (currentQuestion.backText || []).join(', ')
      : (currentQuestion.frontText || []).join(', ');
    const langCode = isFlipped
      ? (currentQuestion.backLanguageCode || 'vi')
      : (currentQuestion.frontLanguageCode || 'en');

    cancel();
    speak({
      text: textToSpeak,
      voice: selectVoiceByCode(voices, langCode),
      rate: 0.9,
      pitch: 1,
      volume: 1,
    });
  }, [currentQuestion, isFlipped, speak, cancel, voices]);
  const handleAssessment = useCallback((assessment: 'known' | 'unknown') => {
    const timeSpent = Math.floor((Date.now() - cardStartTime) / 1000);
    setAssessments((prev) => {
      const newMap = new Map(prev);
      newMap.set(currentCardIndex, assessment);
      return newMap;
    });

    // Save to localStorage immediately
    const storageKey = `flipcard_results_${trainerId}`;
    const currentResults = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const result: TFlipCardResult = {
      cardIndex: currentCardIndex,
      frontText: currentQuestion?.frontText || [tFlip('noTextShort')],
      backText: currentQuestion?.backText || [tFlip('noTextShort')],
      frontLanguageCode: currentQuestion?.frontLanguageCode || 'EN',
      backLanguageCode: currentQuestion?.backLanguageCode || 'VI',
      assessment,
      timeSpent,
    };

    // Update or add result
    const existingIndex = currentResults.findIndex((r: TFlipCardResult) => r.cardIndex === currentCardIndex);
    if (existingIndex >= 0) {
      currentResults[existingIndex] = result;
    } else {
      currentResults.push(result);
    }

    localStorage.setItem(storageKey, JSON.stringify(currentResults));
  }, [currentCardIndex, currentQuestion, trainerId, cardStartTime, tFlip]);

  const handleCardFlip = useCallback(() => {
    setIsFlipped(prev => !prev);

    // Auto-assess as "unknown" when user flips the card
    if (!isFlipped) {
      // A card counts as answered once the user has flipped it to see the answer.
      setRevealedIndexes((prev) => {
        const next = new Set(prev);
        next.add(currentCardIndex);
        return next;
      });
      // User is flipping to see the answer, mark as unknown
      handleAssessment('unknown');
    }
  }, [isFlipped, currentCardIndex, handleAssessment]);

  const toggleUnsure = useCallback(() => {
    setUnsureIndexes((prev) => {
      const next = new Set(prev);
      if (next.has(currentCardIndex)) {
        next.delete(currentCardIndex);
      } else {
        next.add(currentCardIndex);
      }
      return next;
    });
  }, [currentCardIndex]);

  const handleNext = () => {
    if (!isLastCard) {
      setCurrentCardIndex(prev => prev + 1);
      setIsFlipped(false);
      setCardStartTime(Date.now());
    }
  };

  const handlePrevious = () => {
    if (!isFirstCard) {
      setCurrentCardIndex(prev => prev - 1);
      setIsFlipped(false);
      setCardStartTime(Date.now());
    }
  };

  const handleJump = (index: number) => {
    setCurrentCardIndex(index);
    setIsFlipped(false);
    setCardStartTime(Date.now());
    setIsNavigatorOpen(false);
  };

  const handleComplete = () => {
    // Create final exam results
    const results: TFlipCardResult[] = [];
    for (let i = 0; i < totalCards; i++) {
      const question = questions[i];
      const assessment = assessments.get(i) || 'unknown';
      const timeSpent = Math.floor((Date.now() - cardStartTime) / 1000);

      results.push({
        cardIndex: i,
        frontText: question?.frontText || [tFlip('noTextShort')],
        backText: question?.backText || [tFlip('noTextShort')],
        frontLanguageCode: question?.frontLanguageCode || 'EN',
        backLanguageCode: question?.backLanguageCode || 'VI',
        assessment,
        timeSpent,
      });
    }

    const finalExamData: TFlipCardExamData = {
      trainerId,
      trainerName: trainerName || t('flipUntitled'),
      questions,
      results,
      totalTimeElapsed: timeElapsed,
      completedAt: new Date().toISOString(),
    };

    // Save final results to localStorage
    const storageKey = `flipcard_final_results_${trainerId}`;
    localStorage.setItem(storageKey, JSON.stringify(finalExamData));

    setExamResults(finalExamData);
    setExamState('completed');
  };

  const handleBackToTrainers = () => {
    // Clear localStorage before navigating back
    const examStorageKey = `exam_data_${trainerId}`;
    const resultsStorageKey = `flipcard_results_${trainerId}`;
    const finalResultsStorageKey = `flipcard_final_results_${trainerId}`;

    localStorage.removeItem(examStorageKey);
    localStorage.removeItem(resultsStorageKey);
    localStorage.removeItem(finalResultsStorageKey);

    router.push('/vocab-trainer');
  };

  // Timer effect
  useEffect(() => {
    if (examState !== 'taking') {
      return;
    }

    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [examState]);

  // Show results if exam is completed
  if (examState === 'completed' && examResults) {
    return (
      <FlipCardResults
        trainerId={trainerId}
        examData={examResults}
        onBackToTrainers={handleBackToTrainers}
      />
    );
  }

  // Show error state
  if (examState === 'error') {
    return (
      <ExamErrorState
        error={error}
        onBackToTrainers={handleBackToTrainers}
        fallbackMessage={t('examErrorFallback')}
      />
    );
  }

  if (!currentQuestion) {
    return (
      <Alert>
        <AlertDescription>
          {t('noCards')}
        </AlertDescription>
      </Alert>
    );
  }

  const displayName = trainerName || t('flipUntitled');
  const navProps = {
    currentIndex: currentCardIndex,
    totalCount: totalCards,
    answeredCount: revealedIndexes.size,
    isFirst: isFirstCard,
    isLast: isLastCard,
    onPrevious: handlePrevious,
    onNext: handleNext,
    onOpenNavigator: () => setIsNavigatorOpen(true),
    onSubmit: handleComplete,
    canSubmit: true,
    submitLabel: t('complete'),
  };
  // Flip cards finish from the last card only, so the navigator has no submit button here.
  const navigatorProps = {
    totalCount: totalCards,
    currentIndex: currentCardIndex,
    answeredIndexes: revealedIndexes,
    unsureIndexes,
    onJump: handleJump,
  };

  return (
    <div className="min-h-screen bg-background">
      <ExamMobileExitBar
        hasProgress={assessments.size > 0}
        trainerName={displayName}
        timeRemaining={timeRemaining}
      />
      <div className={`${PAGE_CONTAINER_CLASS} space-y-5 pb-32 sm:space-y-6 md:pb-10`}>
        <ExamHeader
          trainerName={displayName}
          currentQuestion={currentCardIndex + 1}
          totalQuestions={totalCards}
          answeredCount={revealedIndexes.size}
          timeRemaining={timeRemaining}
        />

        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_360px] lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="min-w-0 space-y-5">
            <ExamQuestionPanel
              questionLabel={tQuestion('label', { number: currentCardIndex + 1 })}
              isUnsure={unsureIndexes.has(currentCardIndex)}
              onToggleUnsure={toggleUnsure}
              footer={<ExamNavControls variant="desktop" {...navProps} />}
            >
              <FlipCard
                question={currentQuestion}
                isFlipped={isFlipped}
                onFlip={handleCardFlip}
                onPlayAudio={handlePlayAudio}
              />
            </ExamQuestionPanel>

            <ExamNavigatorSummary
              totalCount={totalCards}
              answeredCount={revealedIndexes.size}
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

export default FlipCardExam;
