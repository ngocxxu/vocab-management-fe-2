'use client';

import { PAGE_CONTAINER_CLASS } from '@/components/shared/page-layout';
import type {
  TFormTestVocabTrainerTranslationAudio,
  TranslationAudioExamProps,
  TranslationAudioExamState,
  TRecorderPhase,
  TTranslationAudioDialogue,
} from '@/types/vocab-trainer';
import { AltArrowLeft, ClockCircle, RefreshCircle, Target } from '@solar-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { submitExam } from '@/actions/vocab-trainers';
import { getTranslationAudioResultUrl } from '@/constants/vocab-trainer';
import { ExamErrorState } from '@/shared/ui/shared';
import { Button } from '@/shared/ui/button';
import { EQuestionType } from '@/enum/vocab-trainer';
import { logger } from '@/libs/Logger';
import { showGradingStartedToast } from '@/utils/trainer-toast';
import { cn } from '@/libs/utils';
import { formatExamTime } from './exam-ui-utils';
import { formatClock } from '@/utils/audio-level';
import { uploadAudioToCloudinary } from '@/utils/cloudinary';
import { languageName } from '@/utils/language-label';
import AudioRecorder from './AudioRecorder';
import DialogueDisplay from './DialogueDisplay';
import ExamMobileExitBar from './ExamMobileExitBar';

const TranslationAudioExam: React.FC<TranslationAudioExamProps> = ({ trainerId, examData }) => {
  const t = useTranslations('trainer.audioExam');
  const tSubmit = useTranslations('trainer.fillInSubmit');
  const tExit = useTranslations('trainer.exam.exit');
  const tHeader = useTranslations('trainer.header');
  const tToast = useTranslations('trainer.toast');
  const locale = useLocale();
  // The answer language is named in the dialogue script, so the learner knows which language to answer in.
  const answerLanguage = languageName(examData.sourceLanguageCode, locale);
  const router = useRouter();
  const [timeRemaining, setTimeRemaining] = useState(() => examData.setCountTime || 900);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [examState, setExamState] = useState<TranslationAudioExamState>('taking');
  const [error, setError] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [fileId, setFileId] = useState<string | null>(null);
  const [recorderPhase, setRecorderPhase] = useState<TRecorderPhase>('idle');
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [hintsOn, setHintsOn] = useState(false);

  const isTranslationAudioDialogue = (item: unknown): item is TTranslationAudioDialogue => {
    return (
      typeof item === 'object'
      && item !== null
      && 'speaker' in item
      && 'text' in item
      && typeof (item as { speaker: unknown }).speaker === 'string'
      && typeof (item as { text: unknown }).text === 'string'
    );
  };

  const dialogue = useMemo((): TTranslationAudioDialogue[] => {
    const questionAnswers = examData.questionAnswers || [];
    if (questionAnswers.length === 0) {
      return [];
    }

    const firstItem = questionAnswers[0];
    if (!firstItem) {
      return [];
    }

    if (isTranslationAudioDialogue(firstItem)) {
      const filtered = questionAnswers.filter(isTranslationAudioDialogue);
      if (filtered.length === questionAnswers.length) {
        return filtered as unknown as TTranslationAudioDialogue[];
      }
    }

    if ('content' in firstItem && firstItem.content) {
      try {
        const parsed = JSON.parse(firstItem.content as string) as TTranslationAudioDialogue[];
        if (Array.isArray(parsed) && parsed.every(isTranslationAudioDialogue)) {
          return parsed;
        }
      } catch {
        return [];
      }
    }

    return [];
  }, [examData.questionAnswers]);

  const sourceWords = examData.sourceWords ?? [];
  const dialogueMarks = examData.dialogueMarks ?? [];
  const canSubmit = audioBlob !== null;

  const handleRecordingComplete = useCallback((blob: Blob) => {
    setAudioBlob(blob);
  }, []);

  const handleResetRecording = useCallback(() => {
    setAudioBlob(null);
    setFileId(null);
  }, []);

  const handleRecorderPhaseChange = useCallback((phase: TRecorderPhase, seconds: number) => {
    setRecorderPhase(phase);
    setRecordedSeconds(seconds);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!canSubmit || !audioBlob) {
      return;
    }

    setError(null);

    try {
      let currentFileId = fileId;

      if (!currentFileId) {
        setExamState('uploading');
        try {
          currentFileId = await uploadAudioToCloudinary(audioBlob);
          setFileId(currentFileId);
        } catch (uploadErr) {
          logger.error('Failed to upload audio:', { error: uploadErr, trainerId });
          setError(uploadErr instanceof Error ? uploadErr.message : t('uploadFailed'));
          setExamState('error');
          return;
        }
      }

      setExamState('submitting');

      const examSubmissionData: TFormTestVocabTrainerTranslationAudio = {
        questionType: EQuestionType.TRANSLATION_AUDIO,
        fileId: currentFileId,
        countTime: timeElapsed,
      };

      const result = await submitExam(trainerId, examSubmissionData);

      if (result && typeof result === 'object' && 'error' in result) {
        const errorMessage = result.error as string;
        logger.error('Server error:', { error: errorMessage, trainerId });
        setError(errorMessage || tSubmit('failed'));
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
        } else {
          logger.warn('No jobId found in response:', { result, trainerId });
        }
      }

      if (jobId) {
        const resultData = { jobId, timeElapsed };
        const storageKey = `translation_audio_result_${trainerId}`;
        localStorage.setItem(storageKey, JSON.stringify(resultData));
        // Grading runs in the background. The result page waits for it, and the learner can leave at any time.
        // One toast on submit. The server clears the seen flag on a new submit, so nothing is cleared here.
        showGradingStartedToast(tToast('submitted'));
        // Stay on the result page: it shows the grading state and a Leave button, then the result when it is ready.
        router.push(getTranslationAudioResultUrl(trainerId));
      } else {
        logger.error('Response does not contain jobId:', { result, trainerId });
        setError(tSubmit('noJobId'));
        setExamState('error');
      }
    } catch (err: unknown) {
      logger.error('Failed to submit exam:', { error: err, trainerId });

      let errorMessage = tSubmit('failed');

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
  }, [canSubmit, audioBlob, fileId, timeElapsed, trainerId, router, t, tSubmit, tToast]);

  const handleBackToTrainers = () => {
    router.push('/vocab-trainer');
  };

  useEffect(() => {
    if (examState !== 'taking') {
      return;
    }

    // The exam clock runs for the whole exam, including pauses. It is the total time for the exam.
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [examState]);

  if (examState === 'uploading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="space-y-6 text-center">
          <RefreshCircle size={64} weight="BoldDuotone" className="mx-auto animate-spin text-primary" />
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">
              {t('uploadingTitle')}
            </h2>
            <p className="text-muted-foreground">
              {t('uploadingBody')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (examState === 'submitting') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="space-y-6 text-center">
          <RefreshCircle size={64} weight="BoldDuotone" className="mx-auto animate-spin text-primary" />
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">
              {tSubmit('title')}
            </h2>
            <p className="text-muted-foreground">
              {t('submittingBody')}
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
      />
    );
  }

  let recorderStatus = t('readyToRecord');
  if (recorderPhase === 'recording') {
    recorderStatus = t('recordingStatus');
  } else if (recorderPhase === 'paused') {
    recorderStatus = t('pausedAt', { time: formatClock(recordedSeconds) });
  } else if (recorderPhase === 'recorded') {
    recorderStatus = t('recordedReady', { time: formatClock(recordedSeconds) });
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <ExamMobileExitBar
        hasProgress={audioBlob !== null}
        trainerName={examData.name || t('untitled')}
        timeRemaining={timeRemaining}
      />

      <div className={`${PAGE_CONTAINER_CLASS} w-full space-y-3 pt-4 sm:space-y-6 sm:pt-6`}>
        <header className="hidden space-y-5 md:block">
          <div className="flex items-center justify-between gap-3 rounded-2xl sm:border sm:border-border sm:bg-card sm:p-6">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBackToTrainers}
                aria-label={tExit('back')}
                className="size-10 shrink-0 rounded-full bg-primary/10 text-primary hover:bg-primary/15"
              >
                <AltArrowLeft size={20} weight="BoldDuotone" aria-hidden="true" />
              </Button>
              <div className="hidden size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground sm:flex">
                <Target size={28} weight="BoldDuotone" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <h1 className="truncate text-xl font-bold text-foreground sm:text-2xl lg:text-3xl">
                    {examData.name || t('untitled')}
                  </h1>
                  <span className="hidden rounded-full bg-primary/10 px-3 py-1 text-xs font-bold tracking-wide text-primary uppercase sm:inline-flex">
                    {t('badge')}
                  </span>
                </div>
                <p className="mt-1 hidden text-sm font-medium tracking-wide text-muted-foreground uppercase sm:block">
                  {t('linesCount', { count: dialogue.length })}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground sm:hidden">{t('singlePassAudio')}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex shrink-0 items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 sm:gap-3 sm:px-5 sm:py-3">
                <ClockCircle size={24} weight="BoldDuotone" className="text-primary" />
                <div>
                  <p className="hidden text-[11px] font-bold tracking-wider text-muted-foreground uppercase sm:block">
                    {tHeader('timeRemaining')}
                  </p>
                  <p className="font-mono text-lg font-bold text-foreground sm:text-2xl">{formatExamTime(timeRemaining)}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border py-2.5 text-xs sm:py-3 sm:text-sm">
          <span className="text-muted-foreground">
            <span className="sm:hidden">{t('singleAudioNoteShort')}</span>
            <span className="hidden sm:inline">{t('singleAudioNote')}</span>
          </span>
          <span className="font-medium text-primary">{recorderStatus}</span>
        </div>

        <section className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:p-4">
          <div className="flex items-center justify-between gap-3 sm:contents">
            {sourceWords.length > 0 && (
              <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t('sourceWord')}
              </span>
            )}
            <Button
              variant="outline"
              size="sm"
              aria-pressed={hintsOn}
              disabled={dialogueMarks.length === 0}
              onClick={() => setHintsOn(prev => !prev)}
              className="ml-auto sm:order-last sm:ml-0"
            >
              {hintsOn ? t('hintsOn') : t('hintsOff')}
            </Button>
          </div>
          {sourceWords.length > 0 && (
            <div className="flex min-w-0 flex-wrap gap-2 sm:flex-1">
              {sourceWords.map(word => (
                <span key={word} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-foreground sm:px-3 sm:py-1 sm:text-sm">
                  {word}
                </span>
              ))}
            </div>
          )}
        </section>

        <DialogueDisplay dialogue={dialogue} marks={dialogueMarks} hintsOn={hintsOn} answerLanguageName={answerLanguage} />
      </div>

      <footer className="sticky bottom-0 mt-auto border-t border-border bg-background/95 backdrop-blur">
        <div className={`${PAGE_CONTAINER_CLASS} w-full py-3 sm:py-4`}>
          <AudioRecorder
            onRecordingComplete={handleRecordingComplete}
            onReset={handleResetRecording}
            onPhaseChange={handleRecorderPhaseChange}
            submitButton={(
              <Button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className={cn(
                  'h-11 flex-1 px-5 sm:h-9 sm:flex-none',
                  canSubmit
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                    : 'bg-secondary text-muted-foreground',
                )}
              >
                {t('submitAudio')}
              </Button>
            )}
          />
        </div>
      </footer>
    </div>
  );
};

export default TranslationAudioExam;
