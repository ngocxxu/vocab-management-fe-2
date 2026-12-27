'use client';

import type { AudioRecorderProps, TRecorderPhase } from '@/types/vocab-trainer';
import { Microphone, Pause, Play, Refresh, Stop } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAudioLevel } from '@/hooks/useAudioLevel';
import { cn } from '@/libs/utils';
import { checkRecording, formatClock, isSilentPeak, toLevelBarRatio } from '@/utils/audio-level';

/** How long "Test mic" listens, in milliseconds. */
const TEST_MIC_DURATION_MS = 3000;

/** Four level bars, each a fraction of the live level, so they move a little differently. */
const LEVEL_BAR_SCALES = [0.5, 0.8, 1, 0.7];

const PHASE_DOT_CLASS: Record<TRecorderPhase, string> = {
  idle: 'bg-success',
  recording: 'bg-destructive',
  paused: 'bg-muted-foreground',
  recorded: 'bg-success',
};

type TMicTestResult = 'ok' | 'silent' | 'unavailable';
type TBlockReason = 'tooShort' | 'silent';

/**
 * The footer of the Translation Audio exam: one continuous recording with Start, Pause, Resume, Stop and Re-record.
 * Phase and seconds go up through onPhaseChange, so the page header shows the same state.
 */
const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete, onReset, onPhaseChange, submitButton }) => {
  const t = useTranslations('trainer.recorder');
  const tExam = useTranslations('trainer.audioExam');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [duration, setDuration] = useState(0);
  const [isTestingMic, setIsTestingMic] = useState(false);
  const [micTestResult, setMicTestResult] = useState<TMicTestResult | null>(null);
  const [blockReason, setBlockReason] = useState<TBlockReason | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const activeSecondsRef = useRef(0);
  const micTestTimerRef = useRef<NodeJS.Timeout | null>(null);

  const { level, start: startMeter, stop: stopMeter, getPeak } = useAudioLevel();

  let phase: TRecorderPhase = 'idle';
  if (recordedBlob) {
    phase = 'recorded';
  } else if (isRecording) {
    phase = isPaused ? 'paused' : 'recording';
  }

  useEffect(() => {
    onPhaseChange?.(phase, duration);
  }, [phase, duration, onPhaseChange]);

  const releaseStream = useCallback(() => {
    streamRef.current?.getTracks().forEach(track => track.stop());
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setBlockReason(null);
      setMicTestResult(null);
      // Tracks the peak level for the whole recording, checked on stop.
      const meterActive = startMeter(stream);

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      activeSecondsRef.current = 0;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const check = checkRecording({
          durationSeconds: activeSecondsRef.current,
          peakLevel: meterActive ? getPeak() : null,
        });
        stopMeter();

        if (!check.ok) {
          // Blocked: do not send it. The idle view comes back so the user can record again.
          releaseStream();
          setBlockReason(check.reason);
          setDuration(0);
          return;
        }

        setRecordedBlob(blob);
        onRecordingComplete(blob);
        releaseStream();
      };

      mediaRecorder.start();
      setIsRecording(true);
      setIsPaused(false);
      startTimeRef.current = Date.now();

      durationIntervalRef.current = setInterval(() => {
        if (mediaRecorder.state === 'recording') {
          activeSecondsRef.current = (Date.now() - startTimeRef.current) / 1000;
          setDuration(Math.floor(activeSecondsRef.current));
        }
      }, 100);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      stopMeter();
      toast.error(t('micError'));
    }
  }, [getPeak, onRecordingComplete, releaseStream, startMeter, stopMeter, t]);

  const testMic = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setBlockReason(null);
      setMicTestResult(null);

      if (!startMeter(stream)) {
        releaseStream();
        setMicTestResult('unavailable');
        return;
      }

      setIsTestingMic(true);
      micTestTimerRef.current = setTimeout(() => {
        const peak = getPeak();
        stopMeter();
        releaseStream();
        micTestTimerRef.current = null;
        setIsTestingMic(false);
        setMicTestResult(isSilentPeak(peak) ? 'silent' : 'ok');
      }, TEST_MIC_DURATION_MS);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      toast.error(t('micError'));
    }
  }, [getPeak, releaseStream, startMeter, stopMeter, t]);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    }
  }, []);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      startTimeRef.current = Date.now() - activeSecondsRef.current * 1000;

      durationIntervalRef.current = setInterval(() => {
        if (mediaRecorderRef.current?.state === 'recording') {
          activeSecondsRef.current = (Date.now() - startTimeRef.current) / 1000;
          setDuration(Math.floor(activeSecondsRef.current));
        }
      }, 100);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    }
  }, []);

  // Playback of the saved recording. The object URL is released when the recording is re-recorded or the page unmounts.
  const playbackRef = useRef<HTMLAudioElement | null>(null);
  const playbackUrlRef = useRef<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const stopPlayback = useCallback(() => {
    playbackRef.current?.pause();
    playbackRef.current = null;
    if (playbackUrlRef.current) {
      URL.revokeObjectURL(playbackUrlRef.current);
      playbackUrlRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const togglePlayback = useCallback(() => {
    if (!recordedBlob) {
      return;
    }
    if (isPlaying) {
      playbackRef.current?.pause();
      setIsPlaying(false);
      return;
    }
    if (!playbackRef.current) {
      const url = URL.createObjectURL(recordedBlob);
      playbackUrlRef.current = url;
      const audio = new Audio(url);
      audio.onended = () => setIsPlaying(false);
      playbackRef.current = audio;
    }
    void playbackRef.current.play();
    setIsPlaying(true);
  }, [recordedBlob, isPlaying]);

  useEffect(() => stopPlayback, [stopPlayback]);

  const handleReset = useCallback(() => {
    stopPlayback();
    setRecordedBlob(null);
    setDuration(0);
    activeSecondsRef.current = 0;
    onReset();
  }, [onReset, stopPlayback]);

  useEffect(() => {
    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (micTestTimerRef.current) {
        clearTimeout(micTestTimerRef.current);
      }
      stopMeter();
    };
  }, [stopMeter]);

  const levelRatio = toLevelBarRatio(level);

  let title = tExam('micReady');
  let subtitle = tExam('footerIdle');
  if (phase === 'recording') {
    title = tExam('recordingInProgress');
    subtitle = tExam('footerRecording');
  } else if (phase === 'paused') {
    title = tExam('recordingPaused');
    subtitle = tExam('footerPaused');
  } else if (phase === 'recorded') {
    title = tExam('audioSaved', { time: formatClock(duration) });
    subtitle = tExam('footerRecorded');
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="w-full min-w-0 space-y-1 sm:w-auto">
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground sm:text-base">
          <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', PHASE_DOT_CLASS[phase])} />
          {title}
          <span className="ml-auto font-mono text-base font-bold text-foreground tabular-nums sm:hidden">{formatClock(duration)}</span>
        </p>
        <p className="hidden text-sm text-muted-foreground sm:block">{subtitle}</p>
        {isTestingMic && (
          <div className="space-y-1 pt-1">
            <p className="text-sm text-muted-foreground">{t('testMicListening')}</p>
            <div
              role="meter"
              aria-label={t('testMicLevelAria')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(levelRatio * 100)}
              className="h-2 w-full overflow-hidden rounded-full bg-secondary"
            >
              <div className="h-full w-full origin-left bg-primary" style={{ transform: `scaleX(${levelRatio})` }} />
            </div>
          </div>
        )}
        {micTestResult && !isTestingMic && (
          <p role="status" className={`text-sm font-medium ${micTestResult === 'ok' ? 'text-foreground' : 'text-destructive'}`}>
            {micTestResult === 'ok' && t('micTestOk')}
            {micTestResult === 'silent' && t('micTestSilent')}
            {micTestResult === 'unavailable' && t('micTestUnavailable')}
          </p>
        )}
        {blockReason && !isRecording && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {blockReason === 'tooShort' ? t('blockedTooShort') : t('blockedSilent')}
          </p>
        )}
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
        <div className="hidden items-center gap-3 rounded-xl border border-border bg-card px-4 py-2 sm:flex">
          <div className="flex h-6 items-end gap-1" aria-hidden="true">
            {LEVEL_BAR_SCALES.map(scale => (
              <span
                key={`bar-${scale}`}
                className="h-full w-1 origin-bottom rounded-full bg-primary"
                style={{ transform: `scaleY(${Math.max(0.2, Math.min(1, levelRatio * scale))})` }}
              />
            ))}
          </div>
          <span className="font-mono text-base font-semibold text-foreground tabular-nums">{formatClock(duration)}</span>
        </div>

        {phase !== 'recorded' && (
          <Button
            variant="outline"
            onClick={testMic}
            disabled={isRecording || isTestingMic}
            aria-label={t('testMic')}
            className="size-11 shrink-0 rounded-full border-border bg-secondary px-0 text-foreground hover:bg-secondary/80 sm:h-9 sm:w-auto sm:rounded-md sm:px-4"
          >
            <Microphone size={20} weight="BoldDuotone" className="sm:mr-2" />
            <span className="hidden sm:inline">{t('testMic')}</span>
          </Button>
        )}

        {phase === 'idle' && (
          <Button variant="outline" disabled className="h-11 shrink-0 px-5 sm:h-9">
            <Pause size={20} weight="BoldDuotone" className="mr-2" />
            {t('pause')}
          </Button>
        )}

        {phase === 'idle' && (
          <Button onClick={startRecording} className="h-11 flex-1 bg-primary text-primary-foreground hover:bg-primary/90 sm:h-9 sm:flex-none">
            <Microphone size={20} weight="BoldDuotone" className="mr-2" />
            {t('start')}
          </Button>
        )}

        {phase === 'recording' && (
          <Button variant="outline" onClick={pauseRecording} className="h-11 shrink-0 border-border bg-secondary px-5 text-foreground hover:bg-secondary/80 sm:h-9">
            <Pause size={20} weight="BoldDuotone" className="mr-2" />
            {t('pause')}
          </Button>
        )}

        {phase === 'paused' && (
          <Button onClick={resumeRecording} className="h-11 flex-1 bg-primary text-primary-foreground hover:bg-primary/90 sm:h-9 sm:flex-none">
            <Play size={20} weight="BoldDuotone" className="mr-2" />
            {t('resume')}
          </Button>
        )}

        {(phase === 'recording' || phase === 'paused') && (
          <Button variant="destructive" onClick={stopRecording} className="h-11 flex-1 sm:h-9 sm:flex-none">
            <Stop size={20} weight="BoldDuotone" className="mr-2" />
            {tExam('stopAndFinish')}
          </Button>
        )}

        {phase === 'recorded' && (
          <>
            <Button variant="outline" onClick={togglePlayback} className="h-11 flex-1 text-foreground sm:h-9 sm:flex-none">
              {isPlaying
                ? <Pause size={20} weight="BoldDuotone" className="mr-2" />
                : <Play size={20} weight="BoldDuotone" className="mr-2" />}
              {isPlaying ? t('pause') : t('play')}
            </Button>
            <Button variant="outline" onClick={handleReset} className="h-11 flex-1 text-foreground sm:h-9 sm:flex-none">
              <Refresh size={20} weight="BoldDuotone" className="mr-2" />
              {tExam('reRecordAll')}
            </Button>
            {submitButton}
          </>
        )}
      </div>
    </div>
  );
};

export default AudioRecorder;
