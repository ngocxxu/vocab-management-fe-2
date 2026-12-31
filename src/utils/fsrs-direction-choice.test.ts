import { describe, expect, it } from 'vitest';
import { EFsrsDirection } from '@/enum/vocab-trainer';
import { choiceFromDirections, directionsFromChoice, isSeparateCards } from './fsrs-directions';

describe('fsrs direction choice', () => {
  it('maps each stored direction set to the one choice the form shows', () => {
    expect(choiceFromDirections([EFsrsDirection.SOURCE_TO_TARGET])).toBe('sourceToTarget');
    expect(choiceFromDirections([EFsrsDirection.TARGET_TO_SOURCE])).toBe('targetToSource');
    expect(choiceFromDirections([EFsrsDirection.RANDOM])).toBe('mixed');
    expect(choiceFromDirections([EFsrsDirection.SOURCE_TO_TARGET, EFsrsDirection.TARGET_TO_SOURCE])).toBe('mixed');
  });

  it('reads the separate-cards switch from the two-direction set only', () => {
    expect(isSeparateCards([EFsrsDirection.SOURCE_TO_TARGET, EFsrsDirection.TARGET_TO_SOURCE])).toBe(true);
    expect(isSeparateCards([EFsrsDirection.RANDOM])).toBe(false);
    expect(isSeparateCards([EFsrsDirection.SOURCE_TO_TARGET])).toBe(false);
  });

  it('turns a choice into stored directions, with Mixed plus the switch off meaning Random', () => {
    expect(directionsFromChoice('sourceToTarget', false)).toEqual([EFsrsDirection.SOURCE_TO_TARGET]);
    expect(directionsFromChoice('targetToSource', false)).toEqual([EFsrsDirection.TARGET_TO_SOURCE]);
    expect(directionsFromChoice('mixed', false)).toEqual([EFsrsDirection.RANDOM]);
    expect(directionsFromChoice('mixed', true)).toEqual([EFsrsDirection.SOURCE_TO_TARGET, EFsrsDirection.TARGET_TO_SOURCE]);
  });

  it('round-trips every stored set the form can save', () => {
    const saved = [
      [EFsrsDirection.SOURCE_TO_TARGET],
      [EFsrsDirection.TARGET_TO_SOURCE],
      [EFsrsDirection.RANDOM],
      [EFsrsDirection.SOURCE_TO_TARGET, EFsrsDirection.TARGET_TO_SOURCE],
    ];
    for (const directions of saved) {
      const choice = choiceFromDirections(directions);
      expect(directionsFromChoice(choice, isSeparateCards(directions))).toEqual(directions);
    }
  });
});
