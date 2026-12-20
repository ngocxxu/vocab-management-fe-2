'use client';

import type { TVocabGenerateTextTargetResult } from '@/types/vocab-list';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { generateTextTargetContent } from '@/actions/vocabs';
import { useSocket } from '@/hooks/useSocket';
import { SOCKET_EVENTS } from '@/utils/socket-config';
import { useTextTargetCooldown } from './useTextTargetCooldown';

export type TGeneratedResult = TVocabGenerateTextTargetResult['result'];

type TApplyTargets = {
  hasExamples: boolean;
  onInputChange: (field: string, value: string, targetIndex: number) => void;
  onExampleChange: (exampleIndex: number, field: 'source' | 'target', value: string, targetIndex: number) => void;
  onAddExample: (targetIndex: number) => void;
};

// Writes an AI result into the form for one text target.
export function applyGeneratedResult(result: TGeneratedResult, targetIndex: number, target: TApplyTargets) {
  const { hasExamples, onInputChange, onExampleChange, onAddExample } = target;
  onInputChange('textTarget', result.textTarget, targetIndex);
  onInputChange('wordTypeId', result.wordTypeId ?? '', targetIndex);
  onInputChange('explanationSource', result.explanationSource, targetIndex);
  onInputChange('explanationTarget', result.explanationTarget, targetIndex);

  if (result.vocabExamples && result.vocabExamples.length > 0) {
    const firstExample = result.vocabExamples[0];
    if (hasExamples) {
      onExampleChange(0, 'source', firstExample?.source ?? '', targetIndex);
      onExampleChange(0, 'target', firstExample?.target ?? '', targetIndex);
    } else {
      onAddExample(targetIndex);
      setTimeout(() => {
        onExampleChange(0, 'source', firstExample?.source ?? '', targetIndex);
        onExampleChange(0, 'target', firstExample?.target ?? '', targetIndex);
      }, 0);
    }
  }
}

type UseAIGenerateParams = {
  textSource: string;
  sourceLanguageCode: string;
  targetLanguageCode: string;
  targetIndex: number;
  hasExamples: boolean;
  onInputChange: (field: string, value: string, targetIndex: number) => void;
  onExampleChange: (exampleIndex: number, field: 'source' | 'target', value: string, targetIndex: number) => void;
  onAddExample: (targetIndex: number) => void;
  // When set, the caller gets the result and decides what to do (e.g. show a preview).
  // When not set, the result is written into the form right away.
  onResult?: (result: TGeneratedResult, targetIndex: number) => void;
};

type TActiveJob = { id: string; targetIndex: number };

export function useAIGenerate({
  textSource,
  sourceLanguageCode,
  targetLanguageCode,
  targetIndex,
  hasExamples,
  onInputChange,
  onExampleChange,
  onAddExample,
  onResult,
}: UseAIGenerateParams) {
  const t = useTranslations('vocabList.aiGenerate');
  const [isGenerating, setIsGenerating] = useState(false);
  const { isCooldownActive, cooldownRemaining, markUsed } = useTextTargetCooldown();
  const { socket, isConnected } = useSocket();

  // The job we are waiting for. Refs, so the socket listener always sees the latest value.
  const activeJobRef = useRef<TActiveJob | null>(null);
  // Results that arrived before the HTTP response gave us the job id.
  const earlyResultsRef = useRef(new Map<string, TVocabGenerateTextTargetResult>());
  // Bumped on every new request and on cancel, so an old request never takes effect.
  const generationRef = useRef(0);

  const deliver = useCallback((result: TGeneratedResult, resultTargetIndex: number) => {
    if (onResult) {
      onResult(result, resultTargetIndex);
    } else {
      applyGeneratedResult(result, resultTargetIndex, { hasExamples, onInputChange, onExampleChange, onAddExample });
    }
    toast.success(t('success'));
    markUsed();
    setIsGenerating(false);
  }, [onResult, hasExamples, onInputChange, onExampleChange, onAddExample, markUsed, t]);

  useEffect(() => {
    if (!socket || !isConnected) {
      return;
    }

    const handler = (data: TVocabGenerateTextTargetResult) => {
      const jobId = String(data.jobId);
      const job = activeJobRef.current;
      if (job && job.id === jobId) {
        activeJobRef.current = null;
        deliver(data.result, job.targetIndex);
        return;
      }
      // No job id yet: keep the result, it may be ours. Checked when the HTTP response arrives.
      if (!job) {
        earlyResultsRef.current.set(jobId, data);
      }
    };

    socket.on(SOCKET_EVENTS.VOCAB_GENERATE_TEXT_TARGET_RESULT, handler);
    return () => {
      socket.off(SOCKET_EVENTS.VOCAB_GENERATE_TEXT_TARGET_RESULT, handler);
    };
  }, [socket, isConnected, deliver]);

  const handleGenerateAI = async () => {
    if (!textSource || !sourceLanguageCode || !targetLanguageCode) {
      toast.error(t('fillFirst'));
      return;
    }

    const clickedTargetIndex = targetIndex;
    generationRef.current += 1;
    const generation = generationRef.current;
    activeJobRef.current = null;
    earlyResultsRef.current.clear();
    setIsGenerating(true);
    try {
      const { jobId } = await generateTextTargetContent({
        textSource,
        sourceLanguageCode,
        targetLanguageCode,
      });
      if (generation !== generationRef.current) {
        return;
      }
      const id = String(jobId);
      const early = earlyResultsRef.current.get(id);
      earlyResultsRef.current.clear();
      if (early) {
        deliver(early.result, clickedTargetIndex);
        return;
      }
      activeJobRef.current = { id, targetIndex: clickedTargetIndex };
    } catch (error) {
      if (generation !== generationRef.current) {
        return;
      }
      toast.error(error instanceof Error ? error.message : t('failed'));
      setIsGenerating(false);
    }
  };

  // Stop waiting. A result that arrives later is ignored.
  const cancel = useCallback(() => {
    generationRef.current += 1;
    activeJobRef.current = null;
    earlyResultsRef.current.clear();
    setIsGenerating(false);
  }, []);

  return { isGenerating, isCooldownActive, cooldownRemaining, handleGenerateAI, cancel };
}
