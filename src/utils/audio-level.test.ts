import { describe, expect, it } from 'vitest';
import {
  AUDIO_SILENCE_PEAK_THRESHOLD,
  checkRecording,
  computeRms,
  isSilentPeak,
  LEVEL_BAR_GAIN,
  MIN_RECORDING_SECONDS,
  toLevelBarRatio,
} from '@/utils/audio-level';

describe('computeRms', () => {
  it('returns 0 when there are no samples', () => {
    // Arrange
    const samples = new Float32Array(0);

    // Act
    const rms = computeRms(samples);

    // Assert
    expect(rms).toBe(0);
  });

  it('returns 0 for digital silence', () => {
    expect(computeRms(new Float32Array(2048))).toBe(0);
  });

  it('returns the magnitude for a constant-level signal', () => {
    expect(computeRms([0.5, -0.5, 0.5, -0.5])).toBeCloseTo(0.5);
  });

  it('returns about 0.707 for a full-scale sine wave', () => {
    // RMS of a sine wave with peak 1 is 1 / sqrt(2).
    const samples = new Float32Array(2048);
    for (let i = 0; i < samples.length; i += 1) {
      samples[i] = Math.sin((2 * Math.PI * 8 * i) / samples.length);
    }

    expect(computeRms(samples)).toBeCloseTo(Math.SQRT1_2, 3);
  });
});

describe('isSilentPeak', () => {
  it('is true just below the threshold', () => {
    expect(isSilentPeak(AUDIO_SILENCE_PEAK_THRESHOLD - 0.001)).toBe(true);
  });

  it('is false at the threshold', () => {
    expect(isSilentPeak(AUDIO_SILENCE_PEAK_THRESHOLD)).toBe(false);
  });

  it('is false for a normal speech level', () => {
    expect(isSilentPeak(0.1)).toBe(false);
  });
});

describe('checkRecording', () => {
  it('accepts a long, loud recording', () => {
    expect(checkRecording({ durationSeconds: 5, peakLevel: 0.2 })).toEqual({ ok: true });
  });

  it('accepts a recording that is exactly the minimum length', () => {
    expect(checkRecording({ durationSeconds: MIN_RECORDING_SECONDS, peakLevel: 0.2 })).toEqual({ ok: true });
  });

  it('blocks a silent recording', () => {
    expect(checkRecording({ durationSeconds: 5, peakLevel: 0 })).toEqual({ ok: false, reason: 'silent' });
  });

  it('blocks a recording shorter than the minimum, even when loud', () => {
    expect(checkRecording({ durationSeconds: 0.5, peakLevel: 0.3 })).toEqual({ ok: false, reason: 'tooShort' });
  });

  it('reports too-short first when a recording is both short and silent', () => {
    expect(checkRecording({ durationSeconds: 0.5, peakLevel: 0 })).toEqual({ ok: false, reason: 'tooShort' });
  });

  it('skips the silence check when the peak level is unknown', () => {
    expect(checkRecording({ durationSeconds: 5, peakLevel: null })).toEqual({ ok: true });
  });

  it('still blocks a too-short recording when the peak level is unknown', () => {
    expect(checkRecording({ durationSeconds: 0.2, peakLevel: null })).toEqual({ ok: false, reason: 'tooShort' });
  });
});

describe('toLevelBarRatio', () => {
  it('is 0 for no level', () => {
    expect(toLevelBarRatio(0)).toBe(0);
  });

  it('scales the level by the display gain', () => {
    expect(toLevelBarRatio(0.1)).toBeCloseTo(0.1 * LEVEL_BAR_GAIN);
  });

  it('is clamped to 1 at the top of the bar', () => {
    expect(toLevelBarRatio(1)).toBe(1);
  });

  it('is clamped to 0 for negative input', () => {
    expect(toLevelBarRatio(-0.5)).toBe(0);
  });
});
