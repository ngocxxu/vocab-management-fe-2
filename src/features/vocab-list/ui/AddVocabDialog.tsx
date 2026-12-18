'use client';

import type { AddVocabDialogProps } from '@/types/vocab-list';
import { MagicStick, RefreshCircle } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { PremiumFeatureGate } from '@/components/premium';
import { UserRole } from '@/constants/auth';
import { useIsBelowMd } from '@/hooks/useIsBelowMd';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/shared/ui/alert-dialog';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { useAIGenerate } from '../hooks/useAIGenerate';
import VocabLanguageForm from './VocabLanguageForm';
import TextTargetTabs from './TextTargetTabs';

const AddVocabDialog: React.FC<AddVocabDialogProps> = ({
  formData,
  activeTab,
  onInputChange,
  onExampleChange,
  onAddExample,
  onRemoveExample,
  onAddTextTarget,
  onRemoveTextTarget,
  onActiveTabChange,
  onSubmit,
  onReset,
  open,
  setOpen,
  editMode = false,
  editingItem: _editingItem,
  initialSubjectsData,
  initialLanguagesData,
  initialWordTypesData,
  relationDrafts,
  relationInputValue,
  relationPendingFlags,
  editingRelationId,
  relationAutocompleteItems,
  relationAutocompleteLoading,
  onRelationInputChange,
  onRelationFlagToggle,
  onAddFreeTextRelation,
  onAddLinkedRelation,
  onOpenRelationEditor,
  onUpdateRelationFlags,
  onRemoveRelation,
  hasInvalidRelationDrafts,
  userRole,
}) => {
  const t = useTranslations('vocabList.addDialog');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);
  const isBelowMd = useIsBelowMd();
  // Form and relation drafts as JSON when the dialog opened. Changes are compared with this snapshot.
  const openSnapshotRef = useRef<string | null>(null);
  const currentSnapshot = JSON.stringify({ formData, relationDrafts });

  useEffect(() => {
    // Snapshot once per open. Edits made while open must not reset it.
    openSnapshotRef.current = open ? currentSnapshot : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const hasUnsavedChanges = () => {
    const snapshot = openSnapshotRef.current;
    return snapshot !== null && currentSnapshot !== snapshot;
  };

  const activeTargetIndex = Math.min(
    Math.max(0, Number.parseInt(activeTab, 10) || 0),
    formData.textTargets.length - 1,
  );
  const activeTarget = formData.textTargets[activeTargetIndex];
  const { isGenerating, isCooldownActive, cooldownRemaining, handleGenerateAI } = useAIGenerate({
    textSource: formData.textSource,
    sourceLanguageCode: formData.sourceLanguageCode,
    targetLanguageCode: formData.targetLanguageCode,
    targetIndex: activeTargetIndex,
    hasExamples: (activeTarget?.vocabExamples.length ?? 0) > 0,
    onInputChange,
    onExampleChange,
    onAddExample,
  });

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit();
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeNow = () => {
    onReset();
    onActiveTabChange('0');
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

  const submitLabel = isSubmitting
    ? (
        <>
          <RefreshCircle size={16} weight="BoldDuotone" className="mr-2 animate-spin" />
          {editMode ? t('updating') : t('validating')}
        </>
      )
    : (editMode ? t('updateVocab') : t('addVocab'));

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* Below md the dialog is a full-screen page: top bar, scrolling body, footer moved into the top bar. */}
      <DialogContent mobileFullScreen className="max-h-[90vh] overflow-y-auto max-md:flex max-md:flex-col max-md:gap-0 max-md:!p-0 sm:max-w-[1100px]">
        {/* Spacer for the notch/status bar on phones only. */}
        <div aria-hidden="true" className="pt-safe md:hidden" />
        <div className="mx-auto flex min-h-0 w-full flex-col max-md:min-h-0 max-md:flex-1">
          {/* Below md the header is the top bar: Cancel left, title centre, Save right. */}
          <DialogHeader className="max-md:shrink-0 max-md:flex-row max-md:items-center max-md:gap-2 max-md:border-b max-md:px-3 max-md:pt-2 max-md:pb-2">
            {isBelowMd && (
              <Button variant="ghost" className="min-h-11 px-3" onClick={requestClose} disabled={isSubmitting}>
                {t('cancel')}
              </Button>
            )}
            <div className="min-w-0 flex-1 max-md:text-center">
              <DialogTitle className="max-md:truncate max-md:text-[17px] max-md:leading-tight">{editMode ? t('editTitle') : t('addTitle')}</DialogTitle>
              <DialogDescription className="max-md:sr-only">
                {editMode ? t('editDescription') : t('addDescription')}
              </DialogDescription>
            </div>
            {isBelowMd && (
              <Button className="min-h-11 px-3" onClick={handleSubmit} disabled={isSubmitting || hasInvalidRelationDrafts}>
                {submitLabel}
              </Button>
            )}
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 p-6 pb-0 max-md:min-h-0 max-md:flex-1 max-md:overflow-y-auto max-md:p-4 lg:grid-cols-[minmax(0,300px)_1fr]">
            <div className="flex flex-col gap-4">
              <div className="rounded-lg border bg-card">
                <div className="border-b bg-muted px-4 py-3">
                  <h3 className="text-sm font-semibold">{t('basicInfo')}</h3>
                </div>
                <div className="p-4">
                  <VocabLanguageForm
                    initialLanguagesData={initialLanguagesData}
                    relationDrafts={relationDrafts}
                    relationInputValue={relationInputValue}
                    relationPendingFlags={relationPendingFlags}
                    editingRelationId={editingRelationId}
                    relationAutocompleteItems={relationAutocompleteItems}
                    relationAutocompleteLoading={relationAutocompleteLoading}
                    editMode={editMode}
                    onRelationInputChange={onRelationInputChange}
                    onRelationFlagToggle={onRelationFlagToggle}
                    onAddFreeTextRelation={onAddFreeTextRelation}
                    onAddLinkedRelation={onAddLinkedRelation}
                    onOpenRelationEditor={onOpenRelationEditor}
                    onUpdateRelationFlags={onUpdateRelationFlags}
                    onRemoveRelation={onRemoveRelation}
                    hasInvalidRelationDrafts={hasInvalidRelationDrafts}
                  />
                </div>
              </div>
              <div className="rounded-lg border bg-card">
                <div className="flex items-center justify-between border-b bg-muted px-4 py-3">
                  <h3 className="text-sm font-semibold">{t('textTargets')}</h3>
                  {onAddTextTarget && (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="h-auto p-0 text-xs"
                      onClick={onAddTextTarget}
                      disabled={formData.textTargets.length >= 5}
                    >
                      {t('addNew')}
                    </Button>
                  )}
                </div>
                <div className="p-4">
                  <TextTargetTabs
                    variant="sidebar"
                    initialWordTypesData={initialWordTypesData}
                    textTargets={formData.textTargets}
                    activeTab={activeTab}
                    onActiveTabChange={onActiveTabChange}
                    onRemoveTextTarget={onRemoveTextTarget}
                    userRole={userRole}
                  />
                </div>
              </div>
            </div>
            <div className="min-w-0">
              <div className="rounded-lg border bg-card">
                <div className="flex items-center justify-between border-b bg-muted px-4 py-3">
                  <h3 className="text-sm font-semibold">{t('meaningContext')}</h3>
                  {userRole === UserRole.GUEST
                    ? (
                        <PremiumFeatureGate
                          userRole={userRole}
                          featureName={t('aiFeatureName')}
                          description={t('aiDescription')}
                          onClick={handleGenerateAI}
                          variant="outline"
                          size="sm"
                          className="h-7 gap-1.5 text-xs"
                        >
                          <MagicStick size={12} weight="BoldDuotone" />
                          {t('aiGenerate')}
                        </PremiumFeatureGate>
                      )
                    : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleGenerateAI}
                          disabled={isGenerating || isCooldownActive || !formData.textSource || !formData.sourceLanguageCode || !formData.targetLanguageCode}
                          className="h-7 gap-1.5 text-xs"
                        >
                          {isGenerating
                            ? (
                                <>
                                  <RefreshCircle size={12} weight="BoldDuotone" className="animate-spin" />
                                  {t('generating')}
                                </>
                              )
                            : isCooldownActive
                              ? (
                                  <>
                                    <RefreshCircle size={12} weight="BoldDuotone" />
                                    {t('wait', { seconds: cooldownRemaining })}
                                  </>
                                )
                              : (
                                  <>
                                    <MagicStick size={12} weight="BoldDuotone" />
                                    {t('aiGenerate')}
                                  </>
                                )}
                        </Button>
                      )}
                </div>
                <div className="p-4">
                  <TextTargetTabs
                    variant="content"
                    initialLanguagesData={initialLanguagesData}
                    initialWordTypesData={initialWordTypesData}
                    textTargets={formData.textTargets}
                    activeTab={activeTab}
                    onActiveTabChange={onActiveTabChange}
                    onInputChange={onInputChange}
                    onExampleChange={onExampleChange}
                    onAddExample={onAddExample}
                    onRemoveExample={onRemoveExample}
                    textSource={formData.textSource}
                    sourceLanguageCode={formData.sourceLanguageCode}
                    targetLanguageCode={formData.targetLanguageCode}
                    initialSubjectsData={initialSubjectsData}
                    userRole={userRole}
                  />
                </div>
              </div>
            </div>
            {/* Bottom safe-area space at the end of the scrolling body on phones only. */}
            <div aria-hidden="true" className="pb-safe md:hidden" />
          </div>
          {/* Phone: the same actions live in the top bar, so the footer is not rendered. */}
          {!isBelowMd && (
            <DialogFooter className="pt-4">
              <DialogClose asChild>
                <Button variant="outline" disabled={isSubmitting}>
                  {t('cancel')}
                </Button>
              </DialogClose>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || hasInvalidRelationDrafts}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {submitLabel}
              </Button>
            </DialogFooter>
          )}
        </div>
      </DialogContent>
      <AlertDialog open={discardConfirmOpen} onOpenChange={setDiscardConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('discardTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('discardDescription')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('keepEditing')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDiscard}>{t('discard')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
};

export default AddVocabDialog;
