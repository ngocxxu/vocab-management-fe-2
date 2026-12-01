'use client';

import type { TVocab } from '@/types/vocab-list';
import { SidebarMinimalistic, VolumeLoud } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React from 'react';
import { Button } from '@/shared/ui/button';
import { openFeedButtonId } from '../utils/openFeedButtonId';

type TTextSourceCellProps = {
  vocab: TVocab;
  // pill: the collapse table's chip. plain: the table view's bold text.
  variant: 'pill' | 'plain';
  onSpeak: (vocab: TVocab) => void;
  onOpen: (vocabId: string) => void;
};

// Text Source with speak and Open. Open shows on hover and keyboard focus, and always on touch screens.
const TextSourceCell: React.FC<TTextSourceCellProps> = ({ vocab, variant, onSpeak, onOpen }) => {
  const t = useTranslations('vocabList');

  return (
    <div className={`group flex ${variant === 'pill' ? 'items-center space-x-3' : 'items-start gap-2'}`}>
      {variant === 'pill'
        ? (
            <span
              className="inline-flex max-w-32 min-w-0 shrink-0 items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground sm:max-w-40 md:max-w-48"
              title={vocab.textSource}
            >
              <span className="block min-w-0 truncate">{vocab.textSource}</span>
            </span>
          )
        : <span className="text-sm font-medium text-foreground">{vocab.textSource}</span>}

      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 shrink-0 p-0 hover:bg-accent"
        onClick={(e) => {
          e.stopPropagation();
          onSpeak(vocab);
        }}
        aria-label={t('columns.playPronunciation')}
        title={t('columns.playPronunciation')}
      >
        <VolumeLoud size={16} weight="BoldDuotone" className="text-muted-foreground" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        id={openFeedButtonId(vocab.id)}
        className="h-6 w-6 shrink-0 p-0 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-accent focus-visible:opacity-100 pointer-coarse:opacity-100"
        onClick={() => onOpen(vocab.id)}
        aria-label={t('view.openFeed')}
        title={t('view.openFeed')}
      >
        <SidebarMinimalistic size={16} weight="BoldDuotone" className="text-muted-foreground" />
      </Button>
    </div>
  );
};

export default TextSourceCell;
