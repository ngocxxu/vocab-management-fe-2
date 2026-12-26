'use client';

import type { TQuestionAPI } from '@/types/vocab-trainer';
import { PAGE_CONTAINER_CLASS } from '@/components/shared/page-layout';
import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import React from 'react';
import { toast } from 'sonner';
import { isExamStoppingError } from '@/utils/trainer-job-status';
import { LoadingComponent } from '@/shared/ui/shared';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import VocabExam from '@/components/vocab-trainer/VocabExam';
import { useExamData } from '@/hooks/useExamData';

const FillInBlankChoiceExamPage: React.FC = () => {
  const t = useTranslations('trainer.exam');
  const tJob = useTranslations('trainer.job');
  const tShared = useTranslations('shared');
  const tResults = useTranslations('trainer.results');
  const params = useParams();
  const router = useRouter();
  const trainerId = params.id as string;

  const {
    examData,
    isLoading,
    generationStatus,
    isError,
    error,
    clearExamData,
    loadExamData,
  } = useExamData({
    trainerId,
    autoLoad: true,
    onErrorAction: (err) => {
      if (isExamStoppingError(err)) {
        // Not a failure: the job is still stopping. Retry later.
        toast.info(tJob('stoppingWait'));
        return;
      }
      console.error('Failed to load exam:', err);
      const errorMessage = err instanceof Error ? err.message : t('loadFailed');
      toast.error(t('loadFailed'), {
        description: errorMessage,
        duration: 5000,
      });
      // Don't redirect here - let the error UI handle it
    },
  });

  const handleBackToTrainers = () => {
    router.push('/vocab-trainer');
  };

  // Retry: clear the saved questions and wait for the new job. The page shows the generating state until they are ready.
  const handleRetry = () => {
    clearExamData();
    void loadExamData();
  };

  if (isError) {
    const stopping = isExamStoppingError(error);
    const errorMessage = stopping
      ? tJob('stoppingWait')
      : error instanceof Error
        ? error.message
        : typeof error === 'string'
          ? error
          : t('loadFailedDetail');

    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className={`${PAGE_CONTAINER_CLASS} space-y-6`}>
          <Alert variant={stopping ? 'default' : 'destructive'}>
            <AlertDescription>
              {errorMessage}
            </AlertDescription>
          </Alert>
          <div className="flex justify-center">
            <Button onClick={handleRetry}>
              {tResults('retry')}
            </Button>
            <Button onClick={handleBackToTrainers} variant="outline">
              {tShared('backToTrainers')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading || !examData?.questionAnswers?.length) {
    const loadingMessage = generationStatus === 'generating'
      ? t('generating')
      : t('loading');

    return (
      <LoadingComponent
        title={loadingMessage}
        description={t('waitMoments')}
      />
    );
  }

  return (
    <div className="min-h-full bg-background">
      <VocabExam trainerId={trainerId} examData={examData as TQuestionAPI} onRetry={handleRetry} />
    </div>
  );
};

export default FillInBlankChoiceExamPage;
