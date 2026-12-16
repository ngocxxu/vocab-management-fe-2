'use client';

import type { AudioRecorderProps } from '@/types/vocab-trainer';
import {
  Microphone,
  Pause,
  Play,
  Stop,
  TrashBin2,
} from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAudioLevel } from '@/hooks/useAudioLevel';
import { checkRecording, isSilentPeak, toLevelBarRatio } from '@/utils/audio-level';

/** How long "Test mic" listens, in milliseconds. */
const TEST_MIC_DURATION_MS = 3000;

type TMicTestResult = 'ok' | 'silent' | 'unavailable';
type TBlockReason = 'tooShort' | 'silent';

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete, onReset }) => {
  const t = useTranslations('trainer.recorder');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTestingMic, setIsTestingMic] = useState(false);
  const [micTestResult, setMicTestResult] = useState<TMicTestResult | null>(null);
  const [blockReason, setBlockReason] = useState<TBlockReason | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const activeSecondsRef = useRef(0);
  const micTestTimerRef = useRef<NodeJS.Timeout | null>(null);

  const { level, start: startMeter, stop: stopMeter, getPeak } = useAudioLevel();

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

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
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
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

  const handlePlay = useCallback(() => {
    if (audioRef.current && audioUrl) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  }, [audioUrl, isPlaying]);

  const handleReset = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setRecordedBlob(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setDuration(0);
    onReset();
  }, [audioUrl, onReset]);

  useEffect(() => {
    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      if (micTestTimerRef.current) {
        clearTimeout(micTestTimerRef.current);
      }
      stopMeter();
    };
  }, [stopMeter]);

  const levelRatio = toLevelBarRatio(level);

  return (
    <Card className="border border-border bg-card">
      <CardContent className="p-6">
        <div className="space-y-6">
          {!recordedBlob
            ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="mb-4 text-4xl font-bold text-foreground">
                      {formatTime(duration)}
                    </div>
                    {!isRecording && (
                      <p className="text-sm text-muted-foreground">
                        {t('hint')}
                      </p>
                    )}
                  </div>

                  {isTestingMic && (
                    <div className="space-y-2">
                      <p className="text-center text-sm text-muted-foreground">
                        {t('testMicListening')}
                      </p>
                      <div
                        role="meter"
                        aria-label={t('testMicLevelAria')}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(levelRatio * 100)}
                        className="h-2 w-full overflow-hidden rounded-full bg-secondary"
                      >
                        <div
                          className="h-full w-full origin-left bg-primary"
                          style={{ transform: `scaleX(${levelRatio})` }}
                        />
                      </div>
                    </div>
                  )}

                  {micTestResult && !isTestingMic && (
                    <p
                      role="status"
                      className={`text-center text-sm font-medium ${micTestResult === 'ok' ? 'text-foreground' : 'text-destructive'}`}
                    >
                      {micTestResult === 'ok' && t('micTestOk')}
                      {micTestResult === 'silent' && t('micTestSilent')}
                      {micTestResult === 'unavailable' && t('micTestUnavailable')}
                    </p>
                  )}

                  {blockReason && !isRecording && (
                    <p role="alert" className="text-center text-sm font-medium text-destructive">
                      {blockReason === 'tooShort' ? t('blockedTooShort') : t('blockedSilent')}
                    </p>
                  )}

                  <div className="flex justify-center gap-4">
                    {!isRecording && (
                      <Button
                        variant="outline"
                        onClick={testMic}
                        disabled={isTestingMic}
                        className="border-border bg-secondary text-foreground hover:bg-secondary/80"
                      >
                        <Microphone size={20} weight="BoldDuotone" className="mr-2" />
                        {t('testMic')}
                      </Button>
                    )}
                    {!isRecording
                      ? (
                          <Button
                            onClick={startRecording}
                            disabled={isTestingMic}
                            className="bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            <Microphone size={20} weight="BoldDuotone" className="mr-2" />
                            {t('start')}
                          </Button>
                        )
                      : (
                          <>
                            {isPaused
                              ? (
                                  <Button
                                    onClick={resumeRecording}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                                  >
                                    <Play size={20} weight="BoldDuotone" className="mr-2" />
                                    {t('resume')}
                                  </Button>
                                )
                              : (
                                  <Button
                                    variant="outline"
                                    onClick={pauseRecording}
                                    className="border-border bg-secondary text-foreground hover:bg-secondary/80"
                                  >
                                    <Pause size={20} weight="BoldDuotone" className="mr-2" />
                                    {t('pause')}
                                  </Button>
                                )}
                            <Button
                              variant="destructive"
                              onClick={stopRecording}
                            >
                              <Stop size={20} weight="BoldDuotone" className="mr-2" />
                              {t('stop')}
                            </Button>
                          </>
                        )}
                  </div>
                </div>
              )
            : (
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="mb-2 text-lg font-semibold text-foreground">
                      {t('complete')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t('duration')}
                      {': '}
                      {formatTime(duration)}
                    </p>
                  </div>

                  {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                  <audio
                    ref={audioRef}
                    src={audioUrl || undefined}
                    onEnded={() => setIsPlaying(false)}
                    className="w-full"
                    aria-label={t('playbackAria')}
                  />

                  <div className="flex justify-center gap-4">
                    <Button
                      onClick={handlePlay}
                      variant="outline"
                      className="border-border bg-secondary text-foreground hover:bg-secondary/80"
                    >
                      {isPlaying
                        ? (
                            <>
                              <Pause size={20} weight="BoldDuotone" className="mr-2" />
                              {t('pause')}
                            </>
                          )
                        : (
                            <>
                              <Play size={20} weight="BoldDuotone" className="mr-2" />
                              {t('play')}
                            </>
                          )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleReset}
                      className="border-border bg-secondary text-foreground hover:bg-secondary/80"
                    >
                      <TrashBin2 size={20} weight="BoldDuotone" className="mr-2" />
                      {t('recordAgain')}
                    </Button>
                  </div>
                </div>
              )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AudioRecorder;
