// The DOM id of a word's Open feed icon. VocabFeedPanel finds the icon by this id to return focus to it.
export function openFeedButtonId(vocabId: string): string {
  return `open-feed-${vocabId}`;
}
