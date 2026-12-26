/** Most words one trainer (one test) can hold, in Classic and FSRS. Must match the backend. */
export const MAX_VOCABS_PER_TRAINER = 30;

/**
 * Word count of each trainer that a pick becomes. The split is balanced: 31 words give [16, 15], not [30, 1].
 * A pick within the limit gives one trainer. No words give no trainer.
 */
export const splitWordCounts = (wordCount: number): number[] => {
  const groupCount = Math.ceil(wordCount / MAX_VOCABS_PER_TRAINER);
  const sizes: number[] = [];
  let wordsLeft = wordCount;
  for (let groupsLeft = groupCount; groupsLeft > 0; groupsLeft -= 1) {
    const size = Math.ceil(wordsLeft / groupsLeft);
    sizes.push(size);
    wordsLeft -= size;
  }

  return sizes;
};
