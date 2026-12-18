'use client';

import type { TExamples, TTextTarget, TVocab } from '@/types/vocab-list';
import { Pen, VolumeLoud } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import React from 'react';
import { Button } from '@/shared/ui/button';
import { DeleteActionButton } from '@/shared/ui/shared';
import { cn } from '@/libs/utils';
import { getMasteryColors, getMasteryDisplay, MASTERY_LABEL_KEYS } from '@/utils/vocab-mastery';

type VocabCardProps = Readonly<{
  vocab: TVocab;
  textTarget: TTextTarget | null;
  textTargetIndex: number;
  // Delete is shown once per vocab, on its first text target, as in the table.
  isFirstTarget: boolean;
  onEdit: (vocab: TVocab, textTargetIndex?: number) => void;
  onSpeak: (vocab: TVocab) => void;
  onDeleteVocab: (id: string) => Promise<void | false>;
  onDeleteSuccess: () => void;
  /** Phone only: row checkbox shown at the start of the card. */
  leading?: React.ReactNode;
  /** Phone only: selected cards get the 2px primary border, same as the Conflict card. */
  isSelected?: boolean;
}>;

/**
 * Phone card for one vocab (or one text target of a vocab). Tapping the text opens the detail page at /vocab-list/[id].
 * Shown below md in place of the table rows.
 */
const VocabCard: React.FC<VocabCardProps> = ({
  vocab,
  textTarget,
  textTargetIndex,
  isFirstTarget,
  onEdit,
  onSpeak,
  onDeleteVocab,
  onDeleteSuccess,
  leading,
  isSelected = false,
}) => {
  const t = useTranslations('vocabList');
  const tMastery = useTranslations('mastery');
  const example: TExamples | undefined = textTarget?.vocabExamples?.find(ex => ex.source || ex.target);
  const { label: masteryLabel, kind: masteryKind } = getMasteryDisplay(vocab.masteryScore);

  return (
    <article className={cn('space-y-3 rounded-xl bg-card p-4 shadow-sm', isSelected ? 'border-2 border-primary/50' : 'border border-border')}>
      <div className="flex items-start gap-3">
        {leading && <div className="shrink-0 pt-0.5">{leading}</div>}
        <Link
          href={`/vocab-list/${vocab.id}`}
          className="block min-w-0 flex-1 space-y-1.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <h3 className="text-base font-semibold break-words text-foreground">{vocab.textSource}</h3>
          <p className="text-sm break-words text-muted-foreground">{textTarget?.textTarget ?? '—'}</p>
          {textTarget?.explanationSource && (
            <p className="text-sm break-words text-muted-foreground italic">{textTarget.explanationSource}</p>
          )}
          {example && (
            <div className="border-l-2 border-primary pl-2">
              {example.source && <p className="text-sm break-words text-foreground">{example.source}</p>}
              {example.target && <p className="text-[13px] break-words text-muted-foreground">{example.target}</p>}
            </div>
          )}
        </Link>
        {/* 44px tap target; the visible circle is 36px. */}
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 shrink-0 rounded-full p-0 text-primary hover:bg-transparent"
          aria-label={t('columns.playPronunciation')}
          title={t('columns.playPronunciation')}
          onClick={() => onSpeak(vocab)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 transition-colors hover:bg-primary/15">
            <VolumeLoud size={18} weight="BoldDuotone" />
          </span>
        </Button>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border pt-3 max-md:pt-1.5">
        {/* Delete sits left, same as the Conflict card footer. */}
        {isFirstTarget && (
          <DeleteActionButton
            itemId={vocab.id}
            itemName={t('itemName')}
            onDelete={onDeleteVocab}
            onSuccess={onDeleteSuccess}
            successMessage={t('toast.deleted')}
            errorMessage={t('toast.deleteFailed')}
          />
        )}
        <div className="ml-auto flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-medium ${getMasteryColors(masteryKind).pill}`}
          >
            {tMastery(MASTERY_LABEL_KEYS[masteryLabel])}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 rounded-lg hover:bg-accent"
            aria-label={t('view.editVocab')}
            onClick={() => onEdit(vocab, textTargetIndex)}
          >
            <Pen size={16} weight="BoldDuotone" className="text-muted-foreground" />
          </Button>
        </div>
      </div>
    </article>
  );
};

export default VocabCard;
