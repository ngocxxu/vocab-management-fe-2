import { EFsrsDirection } from '@/enum/vocab-trainer';

/** Random is a choice of its own: it cannot be saved together with Recognise or Recall. */
export function isRandomWithOthers(directions: EFsrsDirection[]): boolean {
  return directions.includes(EFsrsDirection.RANDOM) && directions.length > 1;
}

/** The one choice the trainer form shows. "Mixed" covers both Random and the two directions saved as separate cards. */
export type TDirectionChoice = 'sourceToTarget' | 'targetToSource' | 'mixed';

export function choiceFromDirections(directions: EFsrsDirection[]): TDirectionChoice {
  if (directions.includes(EFsrsDirection.RANDOM) || isSeparateCards(directions)) {
    return 'mixed';
  }

  return directions.includes(EFsrsDirection.TARGET_TO_SOURCE) ? 'targetToSource' : 'sourceToTarget';
}

/** True when both directions are saved, which means one card per direction for each word. */
export function isSeparateCards(directions: EFsrsDirection[]): boolean {
  return directions.includes(EFsrsDirection.SOURCE_TO_TARGET) && directions.includes(EFsrsDirection.TARGET_TO_SOURCE);
}

/** Stored directions for a choice. Mixed with the switch off is Random (one card per word). */
export function directionsFromChoice(choice: TDirectionChoice, separateCards: boolean): EFsrsDirection[] {
  if (choice === 'mixed') {
    return separateCards
      ? [EFsrsDirection.SOURCE_TO_TARGET, EFsrsDirection.TARGET_TO_SOURCE]
      : [EFsrsDirection.RANDOM];
  }

  return choice === 'targetToSource' ? [EFsrsDirection.TARGET_TO_SOURCE] : [EFsrsDirection.SOURCE_TO_TARGET];
}
