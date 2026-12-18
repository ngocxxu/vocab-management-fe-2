'use client';

import type { TRelatedWordItem, TRelatedWordsGroupedResponse } from '@/types/vocab-related-word';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';
import { AddSquare } from '@solar-icons/react/ssr';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/ui/tooltip';
import { flattenRelatedWords } from '../utils/flattenRelatedWords';

type WordRelationsDisplayProps = {
  relatedWords: TRelatedWordItem[] | TRelatedWordsGroupedResponse | undefined;
  onAddFreeTextWord: (word: string) => void;
};

function RelationLetterBadges({ item }: { item: TRelatedWordItem }) {
  const badges: { letter: string; className: string }[] = [];
  if (item.isSynonym) {
    badges.push({ letter: 'S', className: 'bg-success text-success-foreground' });
  }
  if (item.isAntonym) {
    badges.push({ letter: 'A', className: 'bg-destructive text-destructive-foreground' });
  }
  if (item.isRelated) {
    badges.push({ letter: 'R', className: 'bg-primary text-primary-foreground' });
  }
  if (badges.length === 0) {
    return null;
  }
  return (
    <span className="flex items-center gap-0.5">
      {badges.map(b => (
        <span
          key={b.letter}
          className={`inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-semibold ${b.className}`}
        >
          {b.letter}
        </span>
      ))}
    </span>
  );
}

const WordRelationsDisplay: React.FC<WordRelationsDisplayProps> = ({
  relatedWords,
  onAddFreeTextWord,
}) => {
  const t = useTranslations('vocabList.wordRelations');

  if (!relatedWords) {
    return null;
  }

  const items = flattenRelatedWords(relatedWords);
  if (items.length === 0) {
    return null;
  }

  const hasFreeTextWord = items.some(item => !item.linkedVocabId);

  return (
    <TooltipProvider>
      <div className="mt-4">
        <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {t('title')}
        </p>
        <div className="flex flex-wrap gap-2">
          {items.map(item =>
            item.linkedVocabId
              ? (
                  <Link
                    key={item.id}
                    href={`/vocab-list/${item.linkedVocabId}`}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-primary/50 bg-primary/10 px-3 py-1 text-sm font-medium text-primary transition-colors hover:bg-primary/20"
                  >
                    {item.word}
                    <RelationLetterBadges item={item} />
                  </Link>
                )
              : (
                  <Tooltip key={item.id}>
                    <TooltipTrigger asChild>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-muted-foreground/30 bg-muted/40 px-3 py-1 text-sm text-foreground">
                        {item.word}
                        <RelationLetterBadges item={item} />
                        <button
                          type="button"
                          onClick={() => onAddFreeTextWord(item.word)}
                          className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-muted-foreground/15 text-muted-foreground transition-colors hover:bg-primary/20 hover:text-primary"
                          aria-label={t('addAria', { word: item.word })}
                        >
                          <AddSquare size={13} weight="Bold" />
                        </button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      <p className="text-xs">{t('notInListTip')}</p>
                    </TooltipContent>
                  </Tooltip>
                ),
          )}
        </div>
        {hasFreeTextWord && (
          <p className="mt-2 text-xs text-muted-foreground md:hidden">{t('notInListTip')}</p>
        )}
      </div>
    </TooltipProvider>
  );
};

export default WordRelationsDisplay;
