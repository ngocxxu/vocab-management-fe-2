import { describe, expect, it } from 'vitest';
import { MAX_VOCABS_PER_TRAINER, splitWordCounts } from './classic-trainer-split';

describe('splitWordCounts', () => {
  it('gives one trainer at the limit', () => {
    expect(splitWordCounts(MAX_VOCABS_PER_TRAINER)).toEqual([30]);
  });

  it('splits 31 words into 16 and 15', () => {
    expect(splitWordCounts(31)).toEqual([16, 15]);
  });

  it('balances 61 words into 21, 20 and 20', () => {
    expect(splitWordCounts(61)).toEqual([21, 20, 20]);
  });

  it('gives no trainer for no words', () => {
    expect(splitWordCounts(0)).toEqual([]);
  });

  it('keeps the total equal to the pick', () => {
    const total = splitWordCounts(600).reduce((sum, size) => sum + size, 0);
    expect(total).toBe(600);
  });
});
