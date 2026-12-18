'use client';

import type { TCreateTextTarget, TTextTarget, TUpdateTextTarget } from '@/types/vocab-list';
import type { TSubjectResponse } from '@/types/subject';
import type { TWordTypeResponse } from '@/types/word-type';
import { MagicStick, RefreshCircle } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { createTextTarget, updateTextTarget } from '@/actions/text-targets';
import { useIsBelowMd } from '@/hooks/useIsBelowMd';
import { useAIGenerate } from '../hooks/useAIGenerate';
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
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { MultiSelect } from '@/shared/ui/multi-select';
import { ResponsiveSelect } from '@/shared/ui/responsive-select';
import { Textarea } from '@/shared/ui/textarea';
import ExamplesSection from './ExamplesSection';

type TextTargetDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vocabId: string;
  textSource?: string;
  sourceLanguageCode?: string;
  targetLanguageCode?: string;
  editingItem?: TTextTarget | null;
  editMode?: boolean;
  initialSubjectsData?: TSubjectResponse;
  initialWordTypesData?: TWordTypeResponse;
  onSuccess: () => void;
};

type FormState = {
  textTarget: string;
  grammar: string;
  explanationSource: string;
  explanationTarget: string;
  wordTypeId: string;
  subjectIds: string[];
  vocabExamples: Array<{ id: string; source: string; target: string }>;
};

const generateId = () => `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const defaultForm = (): FormState => ({
  textTarget: '',
  grammar: '',
  explanationSource: '',
  explanationTarget: '',
  wordTypeId: '',
  subjectIds: [],
  vocabExamples: [{ id: generateId(), source: '', target: '' }],
});

const TextTargetDialog: React.FC<TextTargetDialogProps> = ({
  open,
  onOpenChange,
  vocabId,
  textSource,
  sourceLanguageCode,
  targetLanguageCode,
  editingItem,
  editMode = false,
  initialSubjectsData,
  initialWordTypesData,
  onSuccess,
}) => {
  const t = useTranslations('vocabList.textTargetDialog');
  const [form, setForm] = useState<FormState>(defaultForm());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);
  const isBelowMd = useIsBelowMd();
  // Form JSON when the dialog opened. Changes are compared with this snapshot.
  const openSnapshotRef = useRef<string | null>(null);

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleAddExample = () => {
    setForm(prev => ({
      ...prev,
      vocabExamples: [...prev.vocabExamples, { id: generateId(), source: '', target: '' }],
    }));
  };

  const handleExampleChange = (exampleIndex: number, field: 'source' | 'target', value: string) => {
    setForm(prev => ({
      ...prev,
      vocabExamples: prev.vocabExamples.map((ex, i) =>
        i === exampleIndex ? { ...ex, [field]: value } : ex,
      ),
    }));
  };

  const { isGenerating, isCooldownActive, cooldownRemaining, handleGenerateAI } = useAIGenerate({
    textSource: textSource ?? '',
    sourceLanguageCode: sourceLanguageCode ?? '',
    targetLanguageCode: targetLanguageCode ?? '',
    targetIndex: 0,
    hasExamples: form.vocabExamples.length > 0,
    onInputChange: (field, value) => updateField(field as keyof FormState, value),
    onExampleChange: (exampleIndex, field, value) => handleExampleChange(exampleIndex, field, value),
    onAddExample: () => handleAddExample(),
  });

  const wordTypes = initialWordTypesData?.items || [];
  const subjects = initialSubjectsData?.items || [];

  useEffect(() => {
    const nextForm: FormState = editMode && editingItem
      ? {
          textTarget: editingItem.textTarget,
          grammar: editingItem.grammar,
          explanationSource: editingItem.explanationSource,
          explanationTarget: editingItem.explanationTarget,
          wordTypeId: editingItem.wordTypeId || '',
          subjectIds: editingItem.textTargetSubjects.map(ts => ts.subject.id),
          vocabExamples: editingItem.vocabExamples.length > 0
            ? editingItem.vocabExamples.map(e => ({ id: generateId(), source: e.source, target: e.target }))
            : [{ id: generateId(), source: '', target: '' }],
        }
      : defaultForm();
    setForm(nextForm);
    // Snapshot the same object that was just set, once per open.
    openSnapshotRef.current = open ? JSON.stringify(nextForm) : null;
  }, [editMode, editingItem, open]);

  const handleClose = () => {
    setForm(defaultForm());
    onOpenChange(false);
  };

  const hasUnsavedChanges = () => {
    const snapshot = openSnapshotRef.current;
    return snapshot !== null && JSON.stringify(form) !== snapshot;
  };

  // Below md the full-screen dialog asks before discarding edits. From md up closing is unchanged.
  const requestClose = () => {
    if (isBelowMd && hasUnsavedChanges()) {
      setDiscardConfirmOpen(true);
      return;
    }
    handleClose();
  };

  const handleConfirmDiscard = () => {
    setDiscardConfirmOpen(false);
    handleClose();
  };

  const handleDialogOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      requestClose();
    }
  };

  const handleSubmit = async () => {
    if (!form.textTarget.trim()) {
      toast.error(t('textRequired'));
      return;
    }
    if (form.subjectIds.length === 0) {
      toast.error(t('subjectRequired'));
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: TCreateTextTarget = {
        textTarget: form.textTarget,
        grammar: form.grammar,
        explanationSource: form.explanationSource,
        explanationTarget: form.explanationTarget,
        wordTypeId: form.wordTypeId || undefined,
        subjects: form.subjectIds.map(id => ({ id })),
        vocabExamples: form.vocabExamples.map(({ source, target }) => ({ source, target })),
      };

      if (editMode && editingItem) {
        await updateTextTarget(vocabId, editingItem.id, payload as TUpdateTextTarget);
        toast.success(t('updated'));
      } else {
        await createTextTarget(vocabId, payload);
        toast.success(t('created'));
      }

      onSuccess();
      handleClose();
    } catch (error) {
      const msg = error instanceof Error ? error.message : t('saveFailed');
      toast.error(t('errorTitle'), { description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveExample = (index: number) => {
    setForm(prev => ({
      ...prev,
      vocabExamples: prev.vocabExamples.filter((_, i) => i !== index),
    }));
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      {/* Below md the dialog is a full-screen page: top bar, scrolling body, Save moved into the top bar. */}
      <DialogContent mobileFullScreen className="max-h-[90vh] overflow-y-auto max-md:flex max-md:flex-col max-md:gap-0 max-md:!p-0 sm:max-w-[700px]">
        {/* Spacer for the notch/status bar on phones only. */}
        <div aria-hidden="true" className="pt-safe md:hidden" />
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
            <Button className="min-h-11 px-3" onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting && <RefreshCircle size={16} className="mr-2 animate-spin" />}
              {editMode ? t('update') : t('create')}
            </Button>
          )}
        </DialogHeader>

        <div className="space-y-6 py-2 max-md:min-h-0 max-md:flex-1 max-md:overflow-y-auto max-md:px-4 max-md:py-4">
          {/* Core Meaning */}
          <section className="pl-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-5 w-2 shrink-0 rounded-full bg-primary" />
                <h4 className="text-sm font-semibold">{t('coreMeaning')}</h4>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGenerateAI}
                disabled={isGenerating || isCooldownActive || !textSource || !sourceLanguageCode || !targetLanguageCode}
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
            </div>
            <div className="space-y-4">
              <div>
                <Label htmlFor="textTarget">{t('targetText')}</Label>
                <Input
                  id="textTarget"
                  placeholder={t('targetTextPlaceholder')}
                  value={form.textTarget}
                  onChange={e => updateField('textTarget', e.target.value)}
                  className="mt-1 w-full"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="wordType">{t('wordType')}</Label>
                  <ResponsiveSelect
                    id="wordType"
                    value={form.wordTypeId || ''}
                    onValueChange={v => updateField('wordTypeId', v === '__none__' ? '' : v)}
                    placeholder={t('selectWordType')}
                    triggerClassName="mt-1 w-full"
                    options={[
                      { value: '__none__', label: t('none') },
                      ...wordTypes.map(wt => ({ value: wt.id, label: wt.name })),
                    ]}
                  />
                </div>
                <div>
                  <Label htmlFor="grammar">{t('grammarNotes')}</Label>
                  <Input
                    id="grammar"
                    placeholder={t('grammarPlaceholder')}
                    value={form.grammar}
                    onChange={e => updateField('grammar', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label className="mb-1 block">{t('subjects')}</Label>
                <MultiSelect
                  options={subjects.map(s => ({ value: s.id, label: s.name }))}
                  defaultValue={form.subjectIds}
                  onValueChange={v => updateField('subjectIds', v)}
                  placeholder={t('chooseSubjects')}
                  maxCount={5}
                  className="w-full"
                  resetOnDefaultValueChange={true}
                  // ponytail: nested inside a modal Dialog, whose react-remove-scroll
                  // lock blocks wheel events on portaled content. modal popover pushes
                  // its own scroll lock so the list scrolls.
                  modalPopover
                />
              </div>
            </div>
          </section>

          {/* Explanations */}
          <section className="pl-4">
            <div className="mb-3 flex items-center gap-2">
              <div className="h-5 w-2 shrink-0 rounded-full bg-primary" />
              <h4 className="text-sm font-semibold">{t('explanations')}</h4>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="explanationSource" className="text-xs tracking-wide uppercase">
                  {t('source')}
                </Label>
                <Textarea
                  id="explanationSource"
                  placeholder={t('sourceExplanationPlaceholder')}
                  value={form.explanationSource}
                  onChange={e => updateField('explanationSource', e.target.value)}
                  className="mt-1"
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="explanationTarget" className="text-xs tracking-wide uppercase">
                  {t('target')}
                </Label>
                <Textarea
                  id="explanationTarget"
                  placeholder={t('targetExplanationPlaceholder')}
                  value={form.explanationTarget}
                  onChange={e => updateField('explanationTarget', e.target.value)}
                  className="mt-1"
                  rows={2}
                />
              </div>
            </div>
          </section>

          {/* Usage Examples */}
          <section className="pl-4">
            <ExamplesSection
              targetIndex={0}
              examples={form.vocabExamples}
              onExampleChange={(exIndex, field, value, _targetIndex) => handleExampleChange(exIndex, field, value)}
              onAddExample={_targetIndex => handleAddExample()}
              onRemoveExample={(exIndex, _targetIndex) => handleRemoveExample(exIndex)}
            />
          </section>
          {/* Bottom safe-area space at the end of the scrolling body on phones only. */}
          <div aria-hidden="true" className="pb-safe md:hidden" />
        </div>

        {/* Phone: the same actions live in the top bar, so the footer is not rendered. */}
        {!isBelowMd && (
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" onClick={handleClose}>{t('cancel')}</Button>
            </DialogClose>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting && <RefreshCircle size={16} className="mr-2 animate-spin" />}
              {editMode ? t('update') : t('create')}
            </Button>
          </DialogFooter>
        )}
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

export default TextTargetDialog;
