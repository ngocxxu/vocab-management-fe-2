'use client';

import { RefreshCircle } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { MAX_VOCABS_PER_TRAINER, splitWordCounts } from '@/utils/classic-trainer-split';
import { useIsBelowMd } from '@/hooks/useIsBelowMd';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import type { TVocab } from '@/types/vocab-list';
import { getVocabsByIds } from '@/actions';
import type {
  AddVocabTrainerDialogProps,
} from '@/types/vocab-trainer';
import { ETrainerMode } from '@/enum/vocab-trainer';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/shared/ui/alert-dialog';
import { removedVocabIds } from '@/utils/trainer-word-removal';
import ClassicReminderFields from './ClassicReminderFields';
import ClassicSettingsFields, { ClassicCardSummary } from './ClassicSettingsFields';
import FsrsSettingsFields, { FsrsCardSummary } from './FsrsSettingsFields';
import TrainerBasicInfoForm from './TrainerBasicInfoForm';
import VocabSelectionForm from './VocabSelectionForm';

const EMPTY_CACHED_LANGUAGE_FOLDERS: AddVocabTrainerDialogProps['cachedLanguageFolders'] = [];

const AddVocabTrainerDialog: React.FC<AddVocabTrainerDialogProps> = ({
  formData,
  onSubmit,
  onReset,
  open,
  setOpen,
  editMode = false,
  initialLanguagesData,
  cachedLanguageFolders = EMPTY_CACHED_LANGUAGE_FOLDERS,
  onLanguageFoldersLoaded,
  editingItem,
  userRole,
  srsDefaults,
  earnedPasses = 0,
}) => {
  const t = useTranslations('trainer.dialog');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedVocabById, setSelectedVocabById] = useState<Record<string, TVocab>>({});
  const [removalConfirmOpen, setRemovalConfirmOpen] = useState(false);
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);
  const isBelowMd = useIsBelowMd();
  // Form state JSON when the dialog opened. Changes are compared with this snapshot.
  const openSnapshotRef = useRef<string | null>(null);

  useEffect(() => {
    // Snapshot once per open. Edits made while open must not reset it.
    openSnapshotRef.current = open ? JSON.stringify(formData) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const hasUnsavedChanges = () => {
    const snapshot = openSnapshotRef.current;
    return snapshot !== null && JSON.stringify(formData) !== snapshot;
  };

  // Only an FSRS trainer keeps a schedule per word, so only there does removing a word cost something.
  const removedCount = editMode && editingItem?.mode === ETrainerMode.FSRS
    ? removedVocabIds(editingItem.vocabAssignments.map(assignment => assignment.vocabId), formData.vocabAssignmentIds || []).length
    : 0;

  const submit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (removedCount > 0) {
      setRemovalConfirmOpen(true);
      return;
    }
    await submit();
  };

  const handleConfirmRemoval = async () => {
    setRemovalConfirmOpen(false);
    await submit();
  };

  const closeNow = () => {
    onReset();
    setOpen(false);
  };

  // Below md the full-screen dialog asks before discarding edits. From md up closing is unchanged.
  const requestClose = () => {
    if (isBelowMd && hasUnsavedChanges()) {
      setDiscardConfirmOpen(true);
      return;
    }
    closeNow();
  };

  const handleConfirmDiscard = () => {
    setDiscardConfirmOpen(false);
    closeNow();
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      requestClose();
      return;
    }
    setOpen(newOpen);
  };

  useEffect(() => {
    if (!open) {
      return;
    }

    const selectedIds = formData.vocabAssignmentIds || [];
    const missingIds = selectedIds.filter(id => !selectedVocabById[id]);
    if (missingIds.length === 0) {
      return;
    }

    let cancelled = false;
    (async () => {
      const result = await getVocabsByIds(missingIds);
      if (cancelled || !Array.isArray(result)) {
        return;
      }
      setSelectedVocabById((prev) => {
        const next = { ...prev };
        result.forEach((v) => {
          next[v.id] = v;
        });
        return next;
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [formData.vocabAssignmentIds, open, selectedVocabById]);

  const selectedWordBadges = useMemo(() => {
    const selectedIds = formData.vocabAssignmentIds || [];
    return selectedIds.map((id) => {
      const vocab = selectedVocabById[id];
      return { id, label: vocab?.textSource };
    });
  }, [formData.vocabAssignmentIds, selectedVocabById]);

  // A word without a translation gets no card; words that are not loaded yet are not counted as missing.
  const wordsWithoutTranslation = useMemo(
    () => (formData.vocabAssignmentIds || [])
      .flatMap((id) => {
        const vocab = selectedVocabById[id];
        return vocab && vocab.textTargets.length === 0 ? [vocab.textSource] : [];
      }),
    [formData.vocabAssignmentIds, selectedVocabById],
  );

  const isFsrs = formData.mode === ETrainerMode.FSRS;

  // A new trainer over the word limit is split into several tests on create. Words are counted once each.
  const pickedWordCount = new Set(formData.vocabAssignmentIds || []).size;
  const splitSizes = editMode ? [] : splitWordCounts(pickedWordCount);
  const willSplit = splitSizes.length > 1;
  // Edit mode never splits. A legacy test over the limit keeps its size but cannot grow.
  const wordLimit = editMode ? Math.max(MAX_VOCABS_PER_TRAINER, editingItem?.vocabAssignments.length ?? 0) : undefined;
  const isOverWordLimit = wordLimit !== undefined && pickedWordCount > wordLimit;
  // A submitted Classic test keeps its words. The backend sets wordsLocked with the same rule as its 409.
  const wordsLocked = editMode && editingItem?.wordsLocked === true;

  const submitLabel = isSubmitting
    ? (
        <>
          <RefreshCircle size={16} weight="BoldDuotone" className="mr-2 animate-spin" />
          {t('creating')}
        </>
      )
    : editMode
      ? t('update')
      : willSplit
        ? t('createSplit', { count: splitSizes.length })
        : t('create');

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* Only the body scrolls. Header and footer are separate rows, so the footer never sits on top of scrolled content. */}
      <DialogContent mobileFullScreen className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[700px] lg:max-w-[950px] xl:max-w-[1100px] 2xl:max-w-[1300px]">
        {/* Below md the header is the top bar: Cancel left, title centre, Save right. */}
        <DialogHeader className="shrink-0 border-b px-6 pt-6 pr-12 pb-4 max-md:flex-row max-md:items-center max-md:gap-2 max-md:px-3 max-md:pt-sheet-header-safe max-md:pr-3 max-md:pb-2">
          {isBelowMd && (
            <Button variant="ghost" className="min-h-11 px-3" onClick={requestClose} disabled={isSubmitting}>
              {t('cancel')}
            </Button>
          )}
          <div className="min-w-0 flex-1 max-md:text-center">
            <DialogTitle className="max-md:text-[17px] max-md:leading-tight max-md:text-balance">{editMode ? t('editTitle') : t('createTitle')}</DialogTitle>
            <DialogDescription className="max-md:sr-only">
              {editMode
                ? t('editDescription')
                : t('createDescription')}
            </DialogDescription>
          </div>
          {isBelowMd && (
            <Button className="min-h-11 px-3" onClick={handleSubmit} disabled={isSubmitting || isOverWordLimit}>
              {submitLabel}
            </Button>
          )}
        </DialogHeader>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 max-md:p-4 lg:grid-cols-[minmax(0,380px)_1fr]">
          <div className="min-w-0 space-y-6">
            <TrainerBasicInfoForm userRole={userRole} selectedWords={selectedWordBadges} editMode={editMode} wordsLocked={wordsLocked} srsDefaults={srsDefaults} />
          </div>
          <div className="min-w-0 space-y-6">
            {willSplit && (
              <Alert role="status" className="border-warning/60 bg-warning/10 text-foreground">
                <AlertDescription className="text-foreground">
                  {t('splitWarning', { words: pickedWordCount, max: MAX_VOCABS_PER_TRAINER, count: splitSizes.length, sizes: splitSizes.join(' + ') })}
                </AlertDescription>
              </Alert>
            )}
            {open && (
              <VocabSelectionForm
                selectedIds={formData.vocabAssignmentIds}
                selectedVocabById={selectedVocabById}
                initialLanguagesData={initialLanguagesData}
                open={open}
                cachedLanguageFolders={cachedLanguageFolders}
                onLanguageFoldersLoaded={onLanguageFoldersLoaded}
                editMode={editMode}
                wordLimit={wordLimit}
                locked={wordsLocked}
              />
            )}
            {isFsrs
              ? (
                  <FsrsSettingsFields
                    editMode={editMode}
                    wordCount={selectedWordBadges.length}
                    wordsWithoutTranslation={wordsWithoutTranslation}
                  />
                )
              : (
                  <>
                    <ClassicSettingsFields />
                    <ClassicReminderFields earnedPasses={earnedPasses} />
                  </>
                )}
          </div>
        </div>

        <DialogFooter className="shrink-0 flex-row flex-wrap items-center justify-between gap-3 border-t bg-card px-6 py-4 shadow-[0_-8px_16px_-12px_rgb(0_0_0/0.25)] max-md:px-3 max-md:pt-3 max-md:pb-sheet-footer-safe sm:justify-between">
          <div className="min-w-0 flex-1">
            {isFsrs
              ? <FsrsCardSummary wordCount={selectedWordBadges.length} wordsWithoutTranslation={wordsWithoutTranslation} />
              : <ClassicCardSummary wordCount={selectedWordBadges.length} />}
          </div>
          {!isBelowMd && (
            <div className="flex gap-2">
              <DialogClose asChild>
                <Button variant="outline" disabled={isSubmitting}>
                  {t('cancel')}
                </Button>
              </DialogClose>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || isOverWordLimit}
              >
                {submitLabel}
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
      <AlertDialog open={removalConfirmOpen} onOpenChange={setRemovalConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('removeTitle', { count: removedCount })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('removeDescription')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleConfirmRemoval()}>{t('removeConfirm')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={discardConfirmOpen} onOpenChange={setDiscardConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('discardTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('discardDescription')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('keepEditing')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDiscard}>
              {t('discard')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
};

export default AddVocabTrainerDialog;
