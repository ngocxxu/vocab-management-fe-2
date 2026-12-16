import { useCallback, useEffect, useRef, useState } from 'react';
import { computeRms } from '@/utils/audio-level';

const FFT_SIZE = 2048;

type TAudioLevelMeter = {
  /** Latest RMS level (0..1). Updates every animation frame while running. */
  level: number;
  /** Starts metering the stream. Returns false when the browser cannot meter it. */
  start: (stream: MediaStream) => boolean;
  /** Stops metering and closes the AudioContext. The peak stays readable until the next start. */
  stop: () => void;
  /** Highest RMS level seen since the last start. */
  getPeak: () => number;
};

/**
 * Meters a MediaStream with an AnalyserNode. Used by the recorder to show a
 * live level during "Test mic" and to track the peak level of a recording.
 */
export const useAudioLevel = (): TAudioLevelMeter => {
  const [level, setLevel] = useState(0);
  const contextRef = useRef<AudioContext | null>(null);
  const frameRef = useRef<number | null>(null);
  const peakRef = useRef(0);

  const stop = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    if (contextRef.current) {
      void contextRef.current.close();
      contextRef.current = null;
    }
    setLevel(0);
  }, []);

  const start = useCallback((stream: MediaStream): boolean => {
    stop();
    peakRef.current = 0;

    try {
      const context = new AudioContext();
      contextRef.current = context;
      void context.resume();

      const analyser = context.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      context.createMediaStreamSource(stream).connect(analyser);

      const samples = new Float32Array(FFT_SIZE);
      const tick = () => {
        analyser.getFloatTimeDomainData(samples);
        const rms = computeRms(samples);
        peakRef.current = Math.max(peakRef.current, rms);
        setLevel(rms);
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
      return true;
    } catch (error) {
      console.error('Audio level meter unavailable:', error);
      stop();
      return false;
    }
  }, [stop]);

  const getPeak = useCallback(() => peakRef.current, []);

  useEffect(() => {
    return stop;
  }, [stop]);

  return { level, start, stop, getPeak };
};
