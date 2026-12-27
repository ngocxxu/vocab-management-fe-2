/**
 * Pure audio-level helpers for the recorder's mic checks.
 * No browser APIs here, so the logic can be unit tested in node.
 */

/**
 * PLACEHOLDER, NOT CALIBRATED. A recording (or mic test) whose loudest moment
 * has an RMS level below this value counts as silent. Measure real recordings
 * (speech, quiet room, muted mic) and pick a value between them before relying on it.
 */
export const AUDIO_SILENCE_PEAK_THRESHOLD = 0.01;

/** Recordings shorter than this many seconds are blocked. */
export const MIN_RECORDING_SECONDS = 1;

/** Scales the RMS level so normal speech fills a useful part of the level bar. Display only, never used in checks. */
export const LEVEL_BAR_GAIN = 4;

type TRecordingCheck
  = | { ok: true }
    | { ok: false; reason: 'tooShort' | 'silent' };

/** Root-mean-square level of time-domain samples (range -1..1). Returns 0 when there are no samples. */
export const computeRms = (samples: ArrayLike<number>): number => {
  if (samples.length === 0) {
    return 0;
  }

  let sumOfSquares = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const sample = samples[i] ?? 0;
    sumOfSquares += sample * sample;
  }

  return Math.sqrt(sumOfSquares / samples.length);
};

export const isSilentPeak = (peakLevel: number): boolean => peakLevel < AUDIO_SILENCE_PEAK_THRESHOLD;

/** Formats seconds as m:ss for the recorder and the exam header. */
export const formatClock = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

/** Fill ratio (0..1) for the level bar. */
export const toLevelBarRatio = (level: number): number => Math.min(1, Math.max(0, level * LEVEL_BAR_GAIN));

/**
 * Decides whether a finished recording can be sent. Too-short is checked first.
 *
 * `peakLevel` null means the meter could not run. The silence check is then
 * skipped, so a broken meter never blocks every recording.
 */
export const checkRecording = ({
  durationSeconds,
  peakLevel,
}: {
  durationSeconds: number;
  peakLevel: number | null;
}): TRecordingCheck => {
  if (durationSeconds < MIN_RECORDING_SECONDS) {
    return { ok: false, reason: 'tooShort' };
  }

  if (peakLevel !== null && isSilentPeak(peakLevel)) {
    return { ok: false, reason: 'silent' };
  }

  return { ok: true };
};
