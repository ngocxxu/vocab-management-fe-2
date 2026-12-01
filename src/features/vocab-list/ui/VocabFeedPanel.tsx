'use client';

import type { TVocab } from '@/types/vocab-list';
import { Eye, Pen, VolumeLoud } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React, { useRef } from 'react';
import { Button } from '@/shared/ui/button';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/shared/ui/drawer';
import { DeleteActionButton } from '@/shared/ui/shared';
import { openFeedButtonId } from '../utils/openFeedButtonId';
import { VocabFeedBody } from './ExpandedRowContent';

type TVocabFeedPanelProps = {
  vocab: TVocab;
  onClose: () => void;
  onSpeak: (vocab: TVocab) => void;
  onView: (vocab: TVocab) => void;
  onEdit: (vocab: TVocab, textTargetIndex?: number) => void;
  onDeleteVocab: (id: string) => Promise<void | false>;
  onDeleteSuccess: () => void;
  onAddFreeTextWord: (word: string) => void;
};

// The Feed card for one word, in a right-side drawer over the list.
// Edit, view and add-word run after the panel has closed, so they never open on top of it.
// Focus goes back to this word's Open icon, found by id.
const VocabFeedPanel: React.FC<TVocabFeedPanelProps> = ({
  vocab,
  onClose,
  onSpeak,
  onView,
  onEdit,
  onDeleteVocab,
  onDeleteSuccess,
  onAddFreeTextWord,
}) => {
  const t = useTranslations('vocabList');
  // Work to run once the panel has unmounted.
  const afterCloseRef = useRef<(() => void) | null>(null);

  const closeThen = (next: () => void) => {
    afterCloseRef.current = next;
    onClose();
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const handleEdit = (item: TVocab, textTargetIndex?: number) => {
    closeThen(() => onEdit(item, textTargetIndex));
  };

  const handleView = (item: TVocab) => {
    closeThen(() => onView(item));
  };

  const handleAddFreeTextWord = (word: string) => {
    closeThen(() => onAddFreeTextWord(word));
  };

  // Radix returns focus only to a DialogTrigger, and this panel has none, so it is handled here.
  // The icon is found by id at close time. It may never have had focus: Safari does not focus a button on click,
  // and a refresh with ?openFeed= opens the panel with nothing focused.
  const handleCloseAutoFocus = (event: Event) => {
    event.preventDefault();
    const next = afterCloseRef.current;
    afterCloseRef.current = null;
    if (next) {
      next();
      return;
    }
    document.getElementById(openFeedButtonId(vocab.id))?.focus();
  };

  const handleDeleteSuccess = () => {
    onClose();
    onDeleteSuccess();
  };

  // A blocked delete returns false, and the list then opens the conflict dialog.
  // Close this panel too, so the dialog never opens on top of it.
  const handleDeleteVocab = async (id: string): Promise<void | false> => {
    const handled = await onDeleteVocab(id);
    if (handled === false) {
      onClose();
    }
    return handled;
  };

  const header = (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <h3 className="max-w-64 min-w-0 truncate text-xl font-bold text-foreground" title={vocab.textSource}>
          {vocab.textSource}
        </h3>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0 p-0"
          onClick={() => onSpeak(vocab)}
          aria-label={t('columns.playPronunciation')}
        >
          <VolumeLoud size={16} weight="BoldDuotone" className="text-muted-foreground" />
        </Button>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg hover:bg-accent"
          aria-label={t('view.viewVocab')}
          onClick={() => handleView(vocab)}
        >
          <Eye size={16} weight="BoldDuotone" className="text-muted-foreground" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg hover:bg-accent"
          aria-label={t('view.editVocab')}
          onClick={() => handleEdit(vocab)}
        >
          <Pen size={16} weight="BoldDuotone" className="text-muted-foreground" />
        </Button>
        <DeleteActionButton
          itemId={vocab.id}
          itemName={t('itemName')}
          onDelete={handleDeleteVocab}
          onSuccess={handleDeleteSuccess}
          successMessage={t('toast.deleted')}
          errorMessage={t('toast.deleteFailed')}
        />
      </div>
    </div>
  );

  return (
    <Drawer open onOpenChange={handleOpenChange}>
      <DrawerContent
        side="right"
        className="max-sm:w-full max-sm:max-w-none sm:max-w-md"
        onCloseAutoFocus={handleCloseAutoFocus}
      >
        <DrawerTitle className="sr-only">{t('view.feed')}</DrawerTitle>
        <DrawerDescription className="sr-only">{t('view.feedDescription')}</DrawerDescription>
        <div className="p-4">
          <VocabFeedBody
            vocab={vocab}
            singleColumn
            headerContent={header}
            emptyState={<p className="text-sm text-muted-foreground">{t('expandedRow.noTextTargets')}</p>}
            onEdit={handleEdit}
            onAddFreeTextWord={handleAddFreeTextWord}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default VocabFeedPanel;
